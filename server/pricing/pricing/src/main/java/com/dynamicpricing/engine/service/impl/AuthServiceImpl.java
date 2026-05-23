package com.dynamicpricing.engine.service.impl;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.dynamicpricing.engine.dto.AuthResponseDTO;
import com.dynamicpricing.engine.dto.LoginRequestDTO;
import com.dynamicpricing.engine.dto.UserDTO;
import com.dynamicpricing.engine.entity.Role;
import com.dynamicpricing.engine.entity.User;
import com.dynamicpricing.engine.repository.UserRepository;
import com.dynamicpricing.engine.security.JwtUtil;
import com.dynamicpricing.engine.service.AuthService;
import com.dynamicpricing.engine.service.UserService;

@Service
public class AuthServiceImpl implements AuthService {

	private final UserService userService;
	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtUtil jwtUtil;
	private final AuthenticationManager authenticationManager;

	public AuthServiceImpl(
			UserService userService,
			UserRepository userRepository,
			PasswordEncoder passwordEncoder,
			JwtUtil jwtUtil,
			AuthenticationManager authenticationManager) {
		this.userService = userService;
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtUtil = jwtUtil;
		this.authenticationManager = authenticationManager;
	}

	@Override
	public UserDTO register(UserDTO userDTO) {
		if (userRepository.findByEmail(userDTO.getEmail()).isPresent()) {
			throw new RuntimeException("Email already registered: " + userDTO.getEmail());
		}
		if (userDTO.getRole() == null) {
			userDTO.setRole(Role.USER);
		}
		userDTO.setPassword(passwordEncoder.encode(userDTO.getPassword()));
		UserDTO registeredUser = userService.createUser(userDTO);
		registeredUser.setPassword(null);
		return registeredUser;
	}

	@Override
	public AuthResponseDTO login(LoginRequestDTO loginRequestDTO) {
		authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(
						loginRequestDTO.getEmail(),
						loginRequestDTO.getPassword()));

		User user = userRepository.findByEmail(loginRequestDTO.getEmail())
				.orElseThrow(() -> new RuntimeException("Invalid email or password"));

		String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

		return new AuthResponseDTO(
				token,
				user.getId(),
				user.getName(),
				user.getEmail(),
				user.getRole());
	}

}
