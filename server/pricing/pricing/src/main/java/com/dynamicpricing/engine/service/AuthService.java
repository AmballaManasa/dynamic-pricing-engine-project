package com.dynamicpricing.engine.service;

import com.dynamicpricing.engine.dto.AuthResponseDTO;
import com.dynamicpricing.engine.dto.LoginRequestDTO;
import com.dynamicpricing.engine.dto.UserDTO;

public interface AuthService {

	UserDTO register(UserDTO userDTO);

	AuthResponseDTO login(LoginRequestDTO loginRequestDTO);

}
