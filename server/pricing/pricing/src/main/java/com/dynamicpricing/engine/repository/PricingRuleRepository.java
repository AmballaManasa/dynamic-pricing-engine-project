package com.dynamicpricing.engine.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dynamicpricing.engine.entity.PricingRule;

public interface PricingRuleRepository extends JpaRepository<PricingRule, Long> {

}
