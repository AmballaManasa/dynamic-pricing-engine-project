package com.dynamicpricing.engine.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.dynamicpricing.engine.entity.PriceDropAlert;
import com.dynamicpricing.engine.repository.PriceDropAlertRepository;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class PriceDropAlertController {

	private final PriceDropAlertRepository priceDropAlertRepository;

	public PriceDropAlertController(PriceDropAlertRepository priceDropAlertRepository) {
		this.priceDropAlertRepository = priceDropAlertRepository;
	}

	@PostMapping("/alerts/subscribe")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER')")
	public ResponseEntity<PriceDropAlert> subscribeToAlert(@RequestBody PriceDropAlert alert) {
		alert.setId(null);
		alert.setIsTriggered(false);
		alert.setTimestamp(LocalDateTime.now());
		return ResponseEntity.ok(priceDropAlertRepository.save(alert));
	}

}
