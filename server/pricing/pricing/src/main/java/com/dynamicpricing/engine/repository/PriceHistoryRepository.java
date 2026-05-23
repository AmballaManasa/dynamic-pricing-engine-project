package com.dynamicpricing.engine.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.dynamicpricing.engine.entity.PriceHistory;
import java.util.List;

public interface PriceHistoryRepository extends JpaRepository<PriceHistory, Long> {
	List<PriceHistory> findByProductIdOrderByTimestampAsc(Long productId);
}
