package com.dynamicpricing.engine.service.impl;

import org.springframework.stereotype.Service;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PriceCacheService {

	private final ConcurrentHashMap<Long, Double> cache = new ConcurrentHashMap<>();

	public void put(Long productId, Double price) {
		if (productId != null && price != null) {
			cache.put(productId, price);
		}
	}

	public Double get(Long productId) {
		if (productId == null) return null;
		return cache.get(productId);
	}

	public void evict(Long productId) {
		if (productId != null) {
			cache.remove(productId);
		}
	}

	public void clear() {
		cache.clear();
	}

}
