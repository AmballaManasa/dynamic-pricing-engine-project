package com.dynamicpricing.engine.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dynamicpricing.engine.dto.AuditLogDTO;
import com.dynamicpricing.engine.service.AuditLogService;

@RestController
@RequestMapping("/api")
public class AuditLogController {

	private final AuditLogService auditLogService;

	public AuditLogController(AuditLogService auditLogService) {
		this.auditLogService = auditLogService;
	}

	@GetMapping("/audit-logs")
	@PreAuthorize("hasAnyRole('ADMIN', 'PRICING_MANAGER')")
	public ResponseEntity<List<AuditLogDTO>> getAllAuditLogs() {
		return ResponseEntity.ok(auditLogService.getAllAuditLogs());
	}

}
