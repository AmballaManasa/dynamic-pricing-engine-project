package com.dynamicpricing.engine.service.impl;

import java.time.LocalDateTime;
import java.time.Duration;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dynamicpricing.engine.dto.PricingResponseDTO;
import com.dynamicpricing.engine.dto.PricingRuleDTO;
import com.dynamicpricing.engine.entity.PricingRule;
import com.dynamicpricing.engine.entity.Product;
import com.dynamicpricing.engine.entity.PriceHistory;
import com.dynamicpricing.engine.entity.PriceDropAlert;
import com.dynamicpricing.engine.entity.AuditLog;
import com.dynamicpricing.engine.repository.PricingRuleRepository;
import com.dynamicpricing.engine.repository.ProductRepository;
import com.dynamicpricing.engine.repository.PriceHistoryRepository;
import com.dynamicpricing.engine.repository.PriceDropAlertRepository;
import com.dynamicpricing.engine.repository.CartLockRepository;
import com.dynamicpricing.engine.repository.AuditLogRepository;
import com.dynamicpricing.engine.service.PricingService;

@Service
public class PricingServiceImpl implements PricingService {

	private final PricingRuleRepository pricingRuleRepository;
	private final ProductRepository productRepository;
	private final PriceHistoryRepository priceHistoryRepository;
	private final PriceDropAlertRepository priceDropAlertRepository;
	private final CartLockRepository cartLockRepository;
	private final PriceCacheService priceCacheService;
	private final AuditLogRepository auditLogRepository;

	public PricingServiceImpl(
			PricingRuleRepository pricingRuleRepository,
			ProductRepository productRepository,
			PriceHistoryRepository priceHistoryRepository,
			PriceDropAlertRepository priceDropAlertRepository,
			CartLockRepository cartLockRepository,
			PriceCacheService priceCacheService,
			AuditLogRepository auditLogRepository) {
		this.pricingRuleRepository = pricingRuleRepository;
		this.productRepository = productRepository;
		this.priceHistoryRepository = priceHistoryRepository;
		this.priceDropAlertRepository = priceDropAlertRepository;
		this.cartLockRepository = cartLockRepository;
		this.priceCacheService = priceCacheService;
		this.auditLogRepository = auditLogRepository;
	}

	@Override
	@Transactional
	public PricingResponseDTO getDynamicPrice(Long productId) {
		Product product = productRepository.findById(productId)
				.orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));

		// Save dynamicPrice initiation
		double oldPrice = product.getCurrentPrice() != null ? product.getCurrentPrice() : (product.getBasePrice() != null ? product.getBasePrice() : 0.0);
		double dynamicPrice = product.getBasePrice() != null ? product.getBasePrice() : 0.0;

		// A/B testing or Static Strategy Profile check
		boolean isStatic = Boolean.TRUE.equals(product.getIsStatic()) || "Static".equalsIgnoreCase(product.getStrategyProfile());

		if (!isStatic) {
			List<PricingRule> activeRules = pricingRuleRepository.findAll().stream()
					.filter(r -> Boolean.TRUE.equals(r.getIsActive()))
					.filter(r -> r.getStrategyProfile() == null || r.getStrategyProfile().equalsIgnoreCase(product.getStrategyProfile()))
					.collect(Collectors.toList());

			// Sort rules by priority (ascending, e.g. 1 is highest priority), then by weight descending
			activeRules.sort((r1, r2) -> {
				int p1 = r1.getPriority() != null ? r1.getPriority() : 999;
				int p2 = r2.getPriority() != null ? r2.getPriority() : 999;
				if (p1 != p2) {
					return Integer.compare(p1, p2);
				}
				double w1 = r1.getWeight() != null ? r1.getWeight() : 0.0;
				double w2 = r2.getWeight() != null ? r2.getWeight() : 0.0;
				return Double.compare(w2, w1);
			});

			for (PricingRule rule : activeRules) {
				if (evaluateRuleCondition(product, rule)) {
					dynamicPrice = applyRuleAction(dynamicPrice, rule, product);
				}
			}
		}

		// Enforce Price Floor and Ceiling boundaries
		if (product.getPriceFloor() != null && dynamicPrice < product.getPriceFloor()) {
			dynamicPrice = product.getPriceFloor();
		}
		if (product.getPriceCeiling() != null && dynamicPrice > product.getPriceCeiling()) {
			dynamicPrice = product.getPriceCeiling();
		}

		// Round to 2 decimal places
		dynamicPrice = Math.round(dynamicPrice * 100.0) / 100.0;

		// Persist changes and cache
		product.setCurrentPrice(dynamicPrice);
		productRepository.save(product);
		priceCacheService.put(productId, dynamicPrice);

		// Log price history and audit log if price changed significantly
		if (product.getCurrentPrice() == null || Math.abs(oldPrice - dynamicPrice) >= 0.01) {
			PriceHistory history = new PriceHistory();
			history.setProductId(productId);
			history.setPrice(dynamicPrice);
			history.setTimestamp(LocalDateTime.now());
			priceHistoryRepository.save(history);

			AuditLog auditLog = new AuditLog();
			auditLog.setAction("Dynamic pricing engine recalculated price");
			auditLog.setProduct(product);
			auditLog.setOldPrice(oldPrice);
			auditLog.setNewPrice(dynamicPrice);
			auditLog.setTimestamp(LocalDateTime.now());
			auditLogRepository.save(auditLog);

			// Trigger Price Drop alerts
			checkPriceDropAlerts(product, oldPrice, dynamicPrice);
		}

		return new PricingResponseDTO(
				product.getId(),
				product.getName(),
				product.getBasePrice(),
				dynamicPrice);
	}

	private boolean evaluateRuleCondition(Product product, PricingRule rule) {
		// Fallback for default old rule types with empty visual builder parameters
		if (rule.getConditionField() == null || rule.getConditionField().trim().isEmpty()) {
			if ("DEMAND".equalsIgnoreCase(rule.getType())) {
				return product.getDemandScore() != null && product.getDemandScore() > 50;
			}
			if ("STOCK".equalsIgnoreCase(rule.getType())) {
				return product.getStock() != null && product.getStock() < 10;
			}
			return false;
		}

		Double fieldValue = null;
		String field = rule.getConditionField().trim().toUpperCase();

		switch (field) {
			case "STOCK":
				fieldValue = product.getStock() != null ? product.getStock().doubleValue() : null;
				break;
			case "DEMAND":
				fieldValue = product.getDemandScore() != null ? product.getDemandScore().doubleValue() : null;
				break;
			case "TIME":
				if (product.getEventDate() != null) {
					fieldValue = (double) Duration.between(LocalDateTime.now(), product.getEventDate()).toHours();
					if (fieldValue < 0) {
						fieldValue = 0.0;
					}
				}
				break;
			case "COMPETITOR":
				fieldValue = product.getCompetitorPrice();
				break;
			default:
				break;
		}

		if (fieldValue == null) {
			return false;
		}

		double condVal = rule.getConditionValue() != null ? rule.getConditionValue() : 0.0;
		String op = rule.getConditionOperator() != null ? rule.getConditionOperator().trim() : "";

		switch (op) {
			case "<":
				return fieldValue < condVal;
			case ">":
				return fieldValue > condVal;
			case "<=":
				return fieldValue <= condVal;
			case ">=":
				return fieldValue >= condVal;
			case "==":
			case "=":
				return Math.abs(fieldValue - condVal) < 0.001;
			case "!=":
				return Math.abs(fieldValue - condVal) >= 0.001;
			default:
				return false;
		}
	}

	private double applyRuleAction(double currentPrice, PricingRule rule, Product product) {
		String action = rule.getActionType() != null ? rule.getActionType().trim().toUpperCase() : "";
		double value = rule.getActionValue() != null ? rule.getActionValue() : 0.0;
		double weight = rule.getWeight() != null ? rule.getWeight() : 0.0;

		// Fallback for default old rule types without action fields
		if (action.isEmpty()) {
			return currentPrice + currentPrice * (weight / 100.0);
		}

		switch (action) {
			case "INCREASE_PCT":
				return currentPrice + currentPrice * (value / 100.0);
			case "DECREASE_PCT":
				return currentPrice - currentPrice * (value / 100.0);
			case "INCREASE_AMT":
				return currentPrice + value;
			case "DECREASE_AMT":
				return currentPrice - value;
			case "MATCH_COMPETITOR":
				if (product.getCompetitorPrice() != null && product.getCompetitorPrice() > 0) {
					return product.getCompetitorPrice();
				}
				return currentPrice;
			default:
				return currentPrice;
		}
	}

	private void checkPriceDropAlerts(Product product, double oldPrice, double dynamicPrice) {
		List<PriceDropAlert> alerts = priceDropAlertRepository.findByProductIdAndIsTriggeredFalse(product.getId());
		for (PriceDropAlert alert : alerts) {
			if (dynamicPrice <= alert.getTargetPrice()) {
				alert.setIsTriggered(true);
				alert.setTimestamp(LocalDateTime.now());
				priceDropAlertRepository.save(alert);
				System.out.println("ALERT TRIGGERED: Price of " + product.getName() + " dropped to " + dynamicPrice + " (Target limit: " + alert.getTargetPrice() + ") for " + alert.getEmail());

				AuditLog alertLog = new AuditLog();
				alertLog.setAction("Price drop target alert triggered for user " + alert.getEmail());
				alertLog.setProduct(product);
				alertLog.setOldPrice(oldPrice);
				alertLog.setNewPrice(dynamicPrice);
				alertLog.setTimestamp(LocalDateTime.now());
				auditLogRepository.save(alertLog);
			}
		}
	}

	@Override
	public List<PricingRuleDTO> getAllPricingRules() {
		return pricingRuleRepository.findAll().stream().map(this::toDto).toList();
	}

	@Override
	public PricingRuleDTO getPricingRuleById(Long id) {
		PricingRule rule = pricingRuleRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Pricing rule not found with id: " + id));
		return toDto(rule);
	}

	@Override
	@Transactional
	public PricingRuleDTO savePricingRule(PricingRuleDTO pricingRuleDTO) {
		PricingRule rule = toEntity(pricingRuleDTO);
		if (rule.getId() == null) {
			PricingRule savedRule = pricingRuleRepository.save(rule);
			return toDto(savedRule);
		}
		PricingRule existingRule = pricingRuleRepository.findById(rule.getId())
				.orElseThrow(() -> new RuntimeException("Pricing rule not found with id: " + rule.getId()));
		existingRule.setRuleName(rule.getRuleName());
		existingRule.setType(rule.getType());
		existingRule.setWeight(rule.getWeight());
		existingRule.setPriority(rule.getPriority());
		existingRule.setConditionField(rule.getConditionField());
		existingRule.setConditionOperator(rule.getConditionOperator());
		existingRule.setConditionValue(rule.getConditionValue());
		existingRule.setActionType(rule.getActionType());
		existingRule.setActionValue(rule.getActionValue());
		existingRule.setStrategyProfile(rule.getStrategyProfile());
		existingRule.setIsActive(rule.getIsActive());

		PricingRule updatedRule = pricingRuleRepository.save(existingRule);
		return toDto(updatedRule);
	}

	@Override
	@Transactional
	public void deletePricingRule(Long id) {
		if (!pricingRuleRepository.existsById(id)) {
			throw new RuntimeException("Pricing rule not found with id: " + id);
		}
		pricingRuleRepository.deleteById(id);
	}

	private PricingRuleDTO toDto(PricingRule rule) {
		if (rule == null) return null;
		return new PricingRuleDTO(
				rule.getId(),
				rule.getRuleName(),
				rule.getType(),
				rule.getWeight(),
				rule.getPriority(),
				rule.getConditionField(),
				rule.getConditionOperator(),
				rule.getConditionValue(),
				rule.getActionType(),
				rule.getActionValue(),
				rule.getStrategyProfile(),
				rule.getIsActive());
	}

	private PricingRule toEntity(PricingRuleDTO dto) {
		if (dto == null) return null;
		return new PricingRule(
				dto.getId(),
				dto.getRuleName(),
				dto.getType(),
				dto.getWeight(),
				dto.getPriority(),
				dto.getConditionField(),
				dto.getConditionOperator(),
				dto.getConditionValue(),
				dto.getActionType(),
				dto.getActionValue(),
				dto.getStrategyProfile(),
				dto.getIsActive());
	}

	@Override
	public com.dynamicpricing.engine.dto.SimulationResponseDTO simulatePrice(com.dynamicpricing.engine.dto.SimulationRequestDTO request) {
		java.util.List<String> logs = new java.util.ArrayList<>();
		logs.add("Simulation started with base price: " + request.getBasePrice());

		double price = request.getBasePrice() != null ? request.getBasePrice() : 0.0;
		boolean isStatic = "Static".equalsIgnoreCase(request.getStrategyProfile());

		if (isStatic) {
			logs.add("Strategy Profile is set to 'Static'. Rule engine bypassed.");
		} else {
			List<PricingRule> activeRules = pricingRuleRepository.findAll().stream()
					.filter(r -> Boolean.TRUE.equals(r.getIsActive()))
					.filter(r -> r.getStrategyProfile() == null || r.getStrategyProfile().equalsIgnoreCase(request.getStrategyProfile()))
					.collect(Collectors.toList());

			// Sort rules by priority (ascending, e.g. 1 is highest priority), then by weight descending
			activeRules.sort((r1, r2) -> {
				int p1 = r1.getPriority() != null ? r1.getPriority() : 999;
				int p2 = r2.getPriority() != null ? r2.getPriority() : 999;
				if (p1 != p2) {
					return Integer.compare(p1, p2);
				}
				double w1 = r1.getWeight() != null ? r1.getWeight() : 0.0;
				double w2 = r2.getWeight() != null ? r2.getWeight() : 0.0;
				return Double.compare(w2, w1);
			});

			logs.add("Active rules for profile '" + request.getStrategyProfile() + "' count: " + activeRules.size());

			// Mock a product object for rule evaluation
			Product mockProduct = new Product();
			mockProduct.setBasePrice(request.getBasePrice());
			mockProduct.setStock(request.getStock());
			mockProduct.setDemandScore(request.getDemandScore());
			mockProduct.setCompetitorPrice(request.getCompetitorPrice());
			mockProduct.setStrategyProfile(request.getStrategyProfile());
			if (request.getHoursToEvent() != null) {
				mockProduct.setEventDate(LocalDateTime.now().plusHours(request.getHoursToEvent()));
			}

			for (PricingRule rule : activeRules) {
				if (evaluateRuleCondition(mockProduct, rule)) {
					double oldVal = price;
					price = applyRuleAction(price, rule, mockProduct);
					logs.add("Rule matches: '" + rule.getRuleName() + "'. Price changed: " + oldVal + " -> " + price + " (Weight: " + rule.getWeight() + ")");
				} else {
					logs.add("Rule bypassed (condition not met): '" + rule.getRuleName() + "'");
				}
			}
		}

		if (request.getPriceFloor() != null && price < request.getPriceFloor()) {
			logs.add("Price floor boundary triggered: " + price + " -> " + request.getPriceFloor());
			price = request.getPriceFloor();
		}
		if (request.getPriceCeiling() != null && price > request.getPriceCeiling()) {
			logs.add("Price ceiling boundary triggered: " + price + " -> " + request.getPriceCeiling());
			price = request.getPriceCeiling();
		}

		price = Math.round(price * 100.0) / 100.0;
		logs.add("Simulation finalized. Final rounded price: " + price);

		return new com.dynamicpricing.engine.dto.SimulationResponseDTO(request.getBasePrice(), price, logs);
	}

}
