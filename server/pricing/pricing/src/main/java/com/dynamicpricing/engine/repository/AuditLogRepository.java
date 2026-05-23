package com.dynamicpricing.engine.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dynamicpricing.engine.entity.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    // 🔴 FIX NOTE:
    // This repository is correct and ready to use.

    // ⚠️ IMPORTANT:
    // If AuditLog entity is not properly annotated (@Entity, @Id),
    // then runtime error will occur here.

    // ⚠️ COMMON ISSUE:
    // If you face 403 in AuditLog API, it's NOT repository issue,
    // it's Spring Security @PreAuthorize or JWT filter blocking request.

}