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
@Table(name = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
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

	// 🔴 FIX NOTE:
	// basePrice, stock, demandScore are used for dynamic pricing calculation
	// 👉 Ensure null check in service layer (avoid NullPointerException)
	// 👉 Example issue: demandScore null -> pricing crash

	// 🔴 FIX NOTE:
	// category may be used for filtering (frontend dropdown)
	// ensure same spelling used in frontend & DB

}