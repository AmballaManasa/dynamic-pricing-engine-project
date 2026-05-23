package com.dynamicpricing.engine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PricingResponseDTO {

	private Long productId;
	private String productName;
	private Double basePrice;
	private Double dynamicPrice;

}
