package com.dynamicpricing.engine.controller;

import java.util.List;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dynamicpricing.engine.dto.ProductDTO;
import com.dynamicpricing.engine.entity.CartLock;
import com.dynamicpricing.engine.entity.PriceHistory;
import com.dynamicpricing.engine.repository.CartLockRepository;
import com.dynamicpricing.engine.repository.PriceHistoryRepository;
import com.dynamicpricing.engine.service.PricingService;
import com.dynamicpricing.engine.service.ProductService;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class ProductController {

	private final ProductService productService;
	private final PricingService pricingService;
	private final PriceHistoryRepository priceHistoryRepository;
	private final CartLockRepository cartLockRepository;

	public ProductController(
			ProductService productService,
			PricingService pricingService,
			PriceHistoryRepository priceHistoryRepository,
			CartLockRepository cartLockRepository) {
		this.productService = productService;
		this.pricingService = pricingService;
		this.priceHistoryRepository = priceHistoryRepository;
		this.cartLockRepository = cartLockRepository;
	}

	@GetMapping("/products")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER', 'PRICING_MANAGER')")
	public ResponseEntity<List<ProductDTO>> getAllProducts() {
		return ResponseEntity.ok(productService.getAllProducts());
	}

	@GetMapping("/products/{id}")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER', 'PRICING_MANAGER')")
	public ResponseEntity<ProductDTO> getProductById(@PathVariable Long id) {
		return ResponseEntity.ok(productService.getProductById(id));
	}

	@PostMapping("/products")
	@PreAuthorize("hasAnyRole('ADMIN', 'PRICING_MANAGER')")
	public ResponseEntity<ProductDTO> createProduct(@RequestBody ProductDTO productDTO) {
		ProductDTO createdProduct = productService.createProduct(productDTO);
		return ResponseEntity.status(HttpStatus.CREATED).body(createdProduct);
	}

	@PutMapping("/products/{id}")
	@PreAuthorize("hasAnyRole('ADMIN', 'PRICING_MANAGER')")
	public ResponseEntity<ProductDTO> updateProduct(@PathVariable Long id, @RequestBody ProductDTO productDTO) {
		return ResponseEntity.ok(productService.updateProduct(id, productDTO));
	}

	@DeleteMapping("/products/{id}")
	@PreAuthorize("hasAnyRole('ADMIN', 'PRICING_MANAGER')")
	public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
		productService.deleteProduct(id);
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/products/{id}/purchase")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER')")
	@org.springframework.transaction.annotation.Transactional
	public ResponseEntity<ProductDTO> purchaseProduct(@PathVariable Long id, @RequestParam(required = false) String username) {
		ProductDTO product = productService.getProductById(id);
		if (product.getStock() == null || product.getStock() <= 0) {
			throw new RuntimeException("Product is out of stock!");
		}

		if (username != null && !username.trim().isEmpty()) {
			cartLockRepository.deleteByUsernameAndProductId(username, id);
		}

		product.setStock(product.getStock() - 1);
		ProductDTO updated = productService.updateProduct(id, product);

		// Recalculate price instantly due to inventory change
		pricingService.getDynamicPrice(id);

		ProductDTO finalized = productService.getProductById(id);
		return ResponseEntity.ok(finalized);
	}

	@GetMapping("/products/{id}/history")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER', 'PRICING_MANAGER')")
	public ResponseEntity<List<PriceHistory>> getPriceHistory(@PathVariable Long id) {
		return ResponseEntity.ok(priceHistoryRepository.findByProductIdOrderByTimestampAsc(id));
	}

	@PostMapping("/products/{id}/lock")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER')")
	@org.springframework.transaction.annotation.Transactional
	public ResponseEntity<CartLock> lockProductPrice(@PathVariable Long id, @RequestParam String username) {
		com.dynamicpricing.engine.dto.PricingResponseDTO priceInfo = pricingService.getDynamicPrice(id);

		java.util.Optional<CartLock> existing = cartLockRepository.findByUsernameAndProductId(username, id);
		CartLock lock;
		if (existing.isPresent()) {
			lock = existing.get();
			lock.setLockedPrice(priceInfo.getDynamicPrice());
			lock.setLockedAt(java.time.LocalDateTime.now());
		} else {
			lock = new CartLock();
			lock.setUsername(username);
			lock.setProductId(id);
			lock.setLockedPrice(priceInfo.getDynamicPrice());
			lock.setLockedAt(java.time.LocalDateTime.now());
		}

		return ResponseEntity.ok(cartLockRepository.save(lock));
	}

	@GetMapping("/products/locks")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER')")
	public ResponseEntity<List<CartLock>> getActiveLocks(@RequestParam String username) {
		List<CartLock> locks = cartLockRepository.findByUsername(username);
		java.time.LocalDateTime now = java.time.LocalDateTime.now();
		List<CartLock> activeLocks = locks.stream()
				.filter(lock -> java.time.Duration.between(lock.getLockedAt(), now).toMinutes() < 15)
				.collect(Collectors.toList());
		return ResponseEntity.ok(activeLocks);
	}

	@DeleteMapping("/products/{id}/lock")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER')")
	@org.springframework.transaction.annotation.Transactional
	public ResponseEntity<Void> unlockProductPrice(@PathVariable Long id, @RequestParam String username) {
		cartLockRepository.deleteByUsernameAndProductId(username, id);
		return ResponseEntity.noContent().build();
	}

}