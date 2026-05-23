package com.dynamicpricing.engine.service.impl;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.dynamicpricing.engine.dto.UserDTO;
import com.dynamicpricing.engine.entity.User;
import com.dynamicpricing.engine.repository.UserRepository;
import com.dynamicpricing.engine.service.UserService;

@Service
public class UserServiceImpl implements UserService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;

	public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	public List<UserDTO> getAllUsers() {
		return userRepository.findAll().stream().map(this::toDto).toList();
	}

	@Override
	public UserDTO getUserById(Long id) {
		User user = userRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("User not found with id: " + id));
		return toDto(user);
	}

	@Override
	public UserDTO createUser(UserDTO userDTO) {
		User user = toEntity(userDTO);
		user.setId(null);
		User savedUser = userRepository.save(user);
		return toDto(savedUser);
	}

	@Override
	public UserDTO updateUser(Long id, UserDTO userDTO) {
		User user = userRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("User not found with id: " + id));
		user.setName(userDTO.getName());
		user.setEmail(userDTO.getEmail());
		if (userDTO.getPassword() != null && !userDTO.getPassword().isBlank()) {
			user.setPassword(passwordEncoder.encode(userDTO.getPassword()));
		}
		user.setGender(userDTO.getGender());
		user.setRole(userDTO.getRole());
		User updatedUser = userRepository.save(user);
		return toDto(updatedUser);
	}

	@Override
	public void deleteUser(Long id) {
		if (!userRepository.existsById(id)) {
			throw new RuntimeException("User not found with id: " + id);
		}
		userRepository.deleteById(id);
	}

	private UserDTO toDto(User user) {
		UserDTO userDTO = new UserDTO(
				user.getId(),
				user.getName(),
				user.getEmail(),
				null,
				user.getGender(),
				user.getRole());
		return userDTO;
	}

	private User toEntity(UserDTO userDTO) {
		return new User(
				userDTO.getId(),
				userDTO.getName(),
				userDTO.getEmail(),
				userDTO.getPassword(),
				userDTO.getGender(),
				userDTO.getRole());
	}

}
