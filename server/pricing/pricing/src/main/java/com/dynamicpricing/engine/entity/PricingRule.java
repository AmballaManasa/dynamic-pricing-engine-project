package com.dynamicpricing.engine.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "pricing_rules")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PricingRule {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String ruleName;

	private String type;

	private Double weight;

	private Integer priority;

	private String conditionField;

	private String conditionOperator;

	private Double conditionValue;

	private String actionType;

	private Double actionValue;

	private String strategyProfile;

	private Boolean isActive;

}