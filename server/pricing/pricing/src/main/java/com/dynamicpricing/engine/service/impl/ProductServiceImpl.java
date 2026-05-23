package com.dynamicpricing.engine.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import com.dynamicpricing.engine.dto.ProductDTO;
import com.dynamicpricing.engine.entity.Product;
import com.dynamicpricing.engine.repository.ProductRepository;
import com.dynamicpricing.engine.service.ProductService;

@Service
public class ProductServiceImpl implements ProductService {

	private final ProductRepository productRepository;

	public ProductServiceImpl(ProductRepository productRepository) {
		this.productRepository = productRepository;
	}

	@Override
	public List<ProductDTO> getAllProducts() {
		return productRepository.findAll().stream().map(this::toDto).toList();
	}

	@Override
	public ProductDTO getProductById(Long id) {
		Product product = productRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
		return toDto(product);
	}

	@Override
	public ProductDTO createProduct(ProductDTO productDTO) {
		Product product = toEntity(productDTO);
		product.setId(null);
		Product savedProduct = productRepository.save(product);
		return toDto(savedProduct);
	}

	@Override
	public ProductDTO updateProduct(Long id, ProductDTO productDTO) {
		Product product = productRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
		product.setName(productDTO.getName());
		product.setBasePrice(productDTO.getBasePrice());
		product.setStock(productDTO.getStock());
		product.setCategory(productDTO.getCategory());
		product.setDemandScore(productDTO.getDemandScore());
		product.setCurrentPrice(productDTO.getCurrentPrice());
		product.setPriceFloor(productDTO.getPriceFloor());
		product.setPriceCeiling(productDTO.getPriceCeiling());
		product.setCompetitorUrl(productDTO.getCompetitorUrl());
		product.setCompetitorPrice(productDTO.getCompetitorPrice());
		product.setEventDate(productDTO.getEventDate());
		product.setIsStatic(productDTO.getIsStatic());
		product.setStrategyProfile(productDTO.getStrategyProfile());
		Product updatedProduct = productRepository.save(product);
		return toDto(updatedProduct);
	}

	@Override
	public void deleteProduct(Long id) {
		if (!productRepository.existsById(id)) {
			throw new RuntimeException("Product not found with id: " + id);
		}
		productRepository.deleteById(id);
	}

	private ProductDTO toDto(Product product) {
		if (product == null) return null;
		return new ProductDTO(
				product.getId(),
				product.getName(),
				product.getBasePrice(),
				product.getStock(),
				product.getCategory(),
				product.getDemandScore(),
				product.getCurrentPrice(),
				product.getPriceFloor(),
				product.getPriceCeiling(),
				product.getCompetitorUrl(),
				product.getCompetitorPrice(),
				product.getEventDate(),
				product.getIsStatic(),
				product.getStrategyProfile());
	}

	private Product toEntity(ProductDTO productDTO) {
		if (productDTO == null) return null;
		return new Product(
				productDTO.getId(),
				productDTO.getName(),
				productDTO.getBasePrice(),
				productDTO.getStock(),
				productDTO.getCategory(),
				productDTO.getDemandScore(),
				productDTO.getCurrentPrice(),
				productDTO.getPriceFloor(),
				productDTO.getPriceCeiling(),
				productDTO.getCompetitorUrl(),
				productDTO.getCompetitorPrice(),
				productDTO.getEventDate(),
				productDTO.getIsStatic(),
				productDTO.getStrategyProfile());
	}

}
