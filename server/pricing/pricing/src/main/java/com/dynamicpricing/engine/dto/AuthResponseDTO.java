package com.dynamicpricing.engine.dto;

import com.dynamicpricing.engine.entity.Role;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponseDTO {

	private String token;
	private Long id;
	private String name;
	private String email;
	private Role role;

}
