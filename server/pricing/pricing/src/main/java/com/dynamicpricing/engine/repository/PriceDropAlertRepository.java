package com.dynamicpricing.engine.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.dynamicpricing.engine.entity.PriceDropAlert;
import java.util.List;

public interface PriceDropAlertRepository extends JpaRepository<PriceDropAlert, Long> {
	List<PriceDropAlert> findByProductIdAndIsTriggeredFalse(Long productId);
	List<PriceDropAlert> findByEmail(String email);
}
