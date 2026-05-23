package com.dynamicpricing.engine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SimulationResponseDTO {

	private Double basePrice;
	private Double finalPrice;
	private List<String> logs;

}
