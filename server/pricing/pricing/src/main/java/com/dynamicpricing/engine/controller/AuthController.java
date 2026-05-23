package com.dynamicpricing.engine.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dynamicpricing.engine.dto.AuthResponseDTO;
import com.dynamicpricing.engine.dto.LoginRequestDTO;
import com.dynamicpricing.engine.dto.UserDTO;
import com.dynamicpricing.engine.service.AuthService;

@RestController
@RequestMapping("/api")
public class AuthController {

	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@PostMapping("/auth/register")
	public ResponseEntity<UserDTO> register(@RequestBody UserDTO userDTO) {

		/*
		 * 🔴 POSSIBLE ERROR: 400 Bad Request
		 * Reason:
		 * If frontend sends JSON with missing fields
		 * (email / password / role),
		 * Spring will still accept it,
		 * but service layer may fail.
		 *
		 * ✅ FIX (DO NOT CHANGE HERE):
		 * Add validation annotations in UserDTO
		 * like @NotNull, @Email, @Size
		 */

		/*
		 * 🔴 POSSIBLE ERROR: 500 Internal Server Error
		 * Reason:
		 * If email already exists in DB,
		 * authService.register() may throw exception.
		 *
		 * ✅ FIX (SERVICE LAYER):
		 * Check duplicate email and throw custom exception
		 * (ex: UserAlreadyExistsException)
		 */

		UserDTO registeredUser = authService.register(userDTO);

		/*
		 * ✅ 201 CREATED is correct for registration
		 * This part is PERFECT.
		 */

		return ResponseEntity.status(HttpStatus.CREATED).body(registeredUser);
	}

	@PostMapping("/auth/login")
	public ResponseEntity<AuthResponseDTO> login(@RequestBody LoginRequestDTO loginRequestDTO) {

		/*
		 * 🔴 POSSIBLE ERROR: 401 Unauthorized
		 * Reason:
		 * Wrong email/password OR
		 * password not encoded properly.
		 *
		 * ✅ FIX (DO NOT CHANGE HERE):
		 * Ensure PasswordEncoder is used
		 * both during register() and login().
		 */

		/*
		 * 🔴 POSSIBLE ERROR: token is null
		 * Reason:
		 * JWT generation logic may not include roles/subject.
		 *
		 * ✅ FIX (JWT UTILITY):
		 * Ensure username + roles are added as claims.
		 */

		AuthResponseDTO authResponse = authService.login(loginRequestDTO);

		/*
		 * ✅ 200 OK is correct for login
		 * Controller logic is correct.
		 */

		return ResponseEntity.ok(authResponse);
	}

}