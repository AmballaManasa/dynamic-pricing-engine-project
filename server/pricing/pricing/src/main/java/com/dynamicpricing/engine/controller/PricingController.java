package com.dynamicpricing.engine.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dynamicpricing.engine.dto.PricingResponseDTO;
import com.dynamicpricing.engine.dto.PricingRuleDTO;
import com.dynamicpricing.engine.dto.SimulationRequestDTO;
import com.dynamicpricing.engine.dto.SimulationResponseDTO;
import com.dynamicpricing.engine.service.PricingService;

@RestController
@RequestMapping("/api")
public class PricingController {

	private final PricingService pricingService;

	public PricingController(PricingService pricingService) {
		this.pricingService = pricingService;
	}

	@GetMapping("/pricing/{productId}")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER', 'PRICING_MANAGER')")
	public ResponseEntity<PricingResponseDTO> getDynamicPrice(@PathVariable Long productId) {
		return ResponseEntity.ok(pricingService.getDynamicPrice(productId));
	}

	@GetMapping("/pricing/rules")
	@PreAuthorize("hasAnyRole('ADMIN', 'PRICING_MANAGER')")
	public ResponseEntity<List<PricingRuleDTO>> getAllPricingRules() {
		return ResponseEntity.ok(pricingService.getAllPricingRules());
	}

	@GetMapping("/pricing/rules/{id}")
	@PreAuthorize("hasAnyRole('ADMIN', 'PRICING_MANAGER')")
	public ResponseEntity<PricingRuleDTO> getPricingRuleById(@PathVariable Long id) {
		return ResponseEntity.ok(pricingService.getPricingRuleById(id));
	}

	@PostMapping("/pricing/rules")
	@PreAuthorize("hasAnyRole('ADMIN', 'PRICING_MANAGER')")
	public ResponseEntity<PricingRuleDTO> createPricingRule(@RequestBody PricingRuleDTO pricingRuleDTO) {
		pricingRuleDTO.setId(null);
		return ResponseEntity.ok(pricingService.savePricingRule(pricingRuleDTO));
	}

	@PutMapping("/pricing/rules/{id}")
	@PreAuthorize("hasAnyRole('ADMIN', 'PRICING_MANAGER')")
	public ResponseEntity<PricingRuleDTO> updatePricingRule(@PathVariable Long id, @RequestBody PricingRuleDTO pricingRuleDTO) {
		pricingRuleDTO.setId(id);
		return ResponseEntity.ok(pricingService.savePricingRule(pricingRuleDTO));
	}

	@DeleteMapping("/pricing/rules/{id}")
	@PreAuthorize("hasAnyRole('ADMIN', 'PRICING_MANAGER')")
	public ResponseEntity<Void> deletePricingRule(@PathVariable Long id) {
		pricingService.deletePricingRule(id);
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/pricing/simulate")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER', 'PRICING_MANAGER')")
	public ResponseEntity<SimulationResponseDTO> simulatePrice(@RequestBody SimulationRequestDTO request) {
		return ResponseEntity.ok(pricingService.simulatePrice(request));
	}

}