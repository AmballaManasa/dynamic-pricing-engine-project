package com.dynamicpricing.engine.service;

import java.util.List;

import com.dynamicpricing.engine.dto.AuditLogDTO;

public interface AuditLogService {

	List<AuditLogDTO> getAllAuditLogs();

	

	AuditLogDTO getAuditLogById(Long id);

	

	AuditLogDTO createAuditLog(AuditLogDTO auditLogDTO);

	

}