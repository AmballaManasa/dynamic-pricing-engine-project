package com.dynamicpricing.engine.service;

import java.util.List;

import com.dynamicpricing.engine.dto.PricingResponseDTO;
import com.dynamicpricing.engine.dto.PricingRuleDTO;

public interface PricingService {

	PricingResponseDTO getDynamicPrice(Long productId);

	/*
	 * 🔴 POSSIBLE ISSUE: incorrect pricing or null product scenario
	 *
	 * Reason:
	 * If productId does not exist in DB,
	 * pricing calculation may fail or return null.
	 *
	 * ❗ Impact:
	 * - 500 Internal Server Error
	 * - Wrong pricing shown to user
	 *
	 * ✅ FIX (IMPLEMENTATION LAYER - ServiceImpl):
	 * - Validate product existence first
	 * - Throw ProductNotFoundException if missing
	 * - Ensure all pricing inputs (stock, demandScore, basePrice) are not null
	 */

	List<PricingRuleDTO> getAllPricingRules();

	/*
	 * 🔴 POSSIBLE ISSUE: unordered / inefficient rule processing
	 *
	 * Reason:
	 * Rules returned as List without sorting or priority handling.
	 *
	 * ❗ Impact:
	 * - Incorrect pricing calculation order
	 * - Inconsistent dynamic pricing results
	 *
	 * ✅ FIX (IMPLEMENTATION LAYER):
	 * - Sort rules by priority/weight before applying
	 * - OR fetch ordered rules from DB (ORDER BY weight DESC)
	 */

	PricingRuleDTO getPricingRuleById(Long id);

	/*
	 * 🔴 POSSIBLE ERROR: null response / rule not found
	 *
	 * Reason:
	 * If rule ID does not exist, repository returns empty result.
	 *
	 * ❗ Impact:
	 * - NullPointerException in controller
	 * - Wrong API response instead of proper 404
	 *
	 * ✅ FIX (IMPLEMENTATION LAYER):
	 * - Use Optional.orElseThrow()
	 * - Throw PricingRuleNotFoundException
	 * - Handle globally using @ControllerAdvice
	 */

	PricingRuleDTO savePricingRule(PricingRuleDTO pricingRuleDTO);

	/*
	 * 🔴 POSSIBLE ISSUE: invalid rule creation / data inconsistency
	 *
	 * Reason:
	 * DTO may contain:
	 * - null ruleName
	 * - invalid type (not in allowed rule types)
	 * - weight = null or negative
	 *
	 * ❗ Impact:
	 * - Broken pricing logic
	 * - Database constraint errors
	 *
	 * ✅ FIX (IMPLEMENTATION LAYER):
	 * - Validate DTO before saving
	 * - Enforce allowed rule types (Enum recommended)
	 * - Ensure weight > 0
	 */

	void deletePricingRule(Long id);

	com.dynamicpricing.engine.dto.SimulationResponseDTO simulatePrice(com.dynamicpricing.engine.dto.SimulationRequestDTO request);

}