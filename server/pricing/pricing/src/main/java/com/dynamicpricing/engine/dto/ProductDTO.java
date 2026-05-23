package com.dynamicpricing.engine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {

	private Long id;
	private String name;
	private Double basePrice;
	private Integer stock;
	private String category;
	private Integer demandScore;
	private Double currentPrice;
	private Double priceFloor;
	private Double priceCeiling;
	private String competitorUrl;
	private Double competitorPrice;
	private LocalDateTime eventDate;
	private Boolean isStatic;
	private String strategyProfile;

}
