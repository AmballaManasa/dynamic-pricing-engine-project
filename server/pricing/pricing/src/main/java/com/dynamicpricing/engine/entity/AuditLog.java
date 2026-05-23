package com.dynamicpricing.engine.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "audit_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuditLog {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String action;

	@ManyToOne(fetch = FetchType.LAZY)

	/*
	 * 🔴 COMMON ERROR: LazyInitializationException
	 * Reason:
	 * FetchType.LAZY means product data
	 * will NOT be loaded immediately.
	 *
	 * ❗ If you try to access auditLog.getProduct()
	 * outside a transaction (ex: in controller),
	 * Hibernate will throw LazyInitializationException.
	 *
	 * ✅ FIX (DO NOT CHANGE HERE):
	 * - Use DTO instead of Entity in controller
	 * - OR fetch product using JOIN FETCH in repository
	 */

	@JoinColumn(name = "product_id", nullable = false)

	/*
	 * 🔴 COMMON ERROR: Cannot insert NULL into product_id
	 * Reason:
	 * While saving AuditLog, if product is NULL,
	 * DB will reject insert.
	 *
	 * ✅ FIX (SERVICE LAYER):
	 * Always set product before saving AuditLog.
	 */

	private Product product;

	private Double oldPrice;

	private Double newPrice;

	private LocalDateTime timestamp;

	/*
	 * 🔴 COMMON ERROR: timestamp is NULL in DB
	 * Reason:
	 * timestamp is never auto-initialized.
	 *
	 * ✅ FIX (SERVICE LAYER):
	 * Before saving:
	 * auditLog.setTimestamp(LocalDateTime.now());
	 *
	 * OR use @PrePersist method (optional).
	 */

}