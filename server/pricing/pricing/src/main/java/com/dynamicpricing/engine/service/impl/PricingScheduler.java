package com.dynamicpricing.engine.service.impl;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import com.dynamicpricing.engine.entity.Product;
import com.dynamicpricing.engine.repository.ProductRepository;
import com.dynamicpricing.engine.service.PricingService;
import java.util.List;

@Component
public class PricingScheduler {

	private final ProductRepository productRepository;
	private final PricingService pricingService;

	public PricingScheduler(ProductRepository productRepository, PricingService pricingService) {
		this.productRepository = productRepository;
		this.pricingService = pricingService;
	}

	// Recalculate dynamic prices for all products every 60 seconds
	@Scheduled(fixedDelay = 60000)
	public void recalculateAllPrices() {
		List<Product> products = productRepository.findAll();
		for (Product product : products) {
			try {
				pricingService.getDynamicPrice(product.getId());
			} catch (Exception e) {
				System.err.println("Error recalculating price for product ID " + product.getId() + ": " + e.getMessage());
			}
		}
	}

}
