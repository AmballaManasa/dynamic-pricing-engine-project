package com.dynamicpricing.engine.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "price_drop_alerts")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PriceDropAlert {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String email;

	private Long productId;

	private Double targetPrice;

	private Boolean isTriggered;

	private LocalDateTime timestamp;

}
