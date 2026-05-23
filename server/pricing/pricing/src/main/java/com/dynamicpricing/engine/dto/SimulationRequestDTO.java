package com.dynamicpricing.engine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SimulationRequestDTO {

	private Double basePrice;
	private Integer stock;
	private Integer demandScore;
	private Double competitorPrice;
	private Integer hoursToEvent;
	private String strategyProfile;
	private Double priceFloor;
	private Double priceCeiling;

}
