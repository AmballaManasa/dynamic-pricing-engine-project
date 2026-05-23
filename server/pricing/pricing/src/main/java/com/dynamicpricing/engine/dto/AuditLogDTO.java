package com.dynamicpricing.engine.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuditLogDTO {

	private Long id;
	private String action;
	private Long productId;
	private Double oldPrice;
	private Double newPrice;
	private LocalDateTime timestamp;

}
