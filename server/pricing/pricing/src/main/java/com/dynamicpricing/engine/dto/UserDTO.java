package com.dynamicpricing.engine.dto;

import com.dynamicpricing.engine.entity.Role;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {

	private Long id;
	private String name;
	private String email;
	private String password;
	private String gender;
	private Role role;

}
