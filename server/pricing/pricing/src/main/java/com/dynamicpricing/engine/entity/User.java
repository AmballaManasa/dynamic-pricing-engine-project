package com.dynamicpricing.engine.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String name;

	@Column(unique = true, nullable = false)
	private String email;

	@Column(nullable = false)
	private String password;

	private String gender;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private Role role;
	// FIX NOTE: DB lo store ayye role string (ADMIN / USER / PRICING_MANAGER)
	// Spring Security expects ROLE_ADMIN format if using hasRole()
	// 👉 If @PreAuthorize uses hasRole(), then role must be ROLE_ADMIN
	// 👉 If you use hasAnyAuthority(), then ADMIN is enough

}