package com.dynamicpricing.engine.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import com.dynamicpricing.engine.dto.AuditLogDTO;
import com.dynamicpricing.engine.entity.AuditLog;
import com.dynamicpricing.engine.entity.Product;
import com.dynamicpricing.engine.repository.AuditLogRepository;
import com.dynamicpricing.engine.repository.ProductRepository;
import com.dynamicpricing.engine.service.AuditLogService;

@Service
public class AuditLogServiceImpl implements AuditLogService {

	private final AuditLogRepository auditLogRepository;
	private final ProductRepository productRepository;

	public AuditLogServiceImpl(AuditLogRepository auditLogRepository, ProductRepository productRepository) {
		this.auditLogRepository = auditLogRepository;
		this.productRepository = productRepository;
	}

	@Override
	public List<AuditLogDTO> getAllAuditLogs() {
		return auditLogRepository.findAll().stream().map(this::toDto).toList();
	}

	@Override
	public AuditLogDTO getAuditLogById(Long id) {
		AuditLog auditLog = auditLogRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Audit log not found with id: " + id));
		return toDto(auditLog);
	}

	@Override
	public AuditLogDTO createAuditLog(AuditLogDTO auditLogDTO) {
		Product product = productRepository.findById(auditLogDTO.getProductId())
				.orElseThrow(() -> new RuntimeException("Product not found with id: " + auditLogDTO.getProductId()));

		AuditLog auditLog = new AuditLog();
		auditLog.setAction(auditLogDTO.getAction());
		auditLog.setProduct(product);
		auditLog.setOldPrice(auditLogDTO.getOldPrice());
		auditLog.setNewPrice(auditLogDTO.getNewPrice());
		auditLog.setTimestamp(auditLogDTO.getTimestamp() != null ? auditLogDTO.getTimestamp() : java.time.LocalDateTime.now());

		AuditLog savedAuditLog = auditLogRepository.save(auditLog);
		return toDto(savedAuditLog);
	}

	private AuditLogDTO toDto(AuditLog auditLog) {
		return new AuditLogDTO(
				auditLog.getId(),
				auditLog.getAction(),
				auditLog.getProduct().getId(),
				auditLog.getOldPrice(),
				auditLog.getNewPrice(),
				auditLog.getTimestamp());
	}

}
