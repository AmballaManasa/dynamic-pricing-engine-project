package com.dynamicpricing.engine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PricingRuleDTO {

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
