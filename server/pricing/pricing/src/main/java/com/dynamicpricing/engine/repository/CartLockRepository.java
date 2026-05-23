package com.dynamicpricing.engine.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.dynamicpricing.engine.entity.CartLock;
import java.util.List;
import java.util.Optional;

public interface CartLockRepository extends JpaRepository<CartLock, Long> {
	Optional<CartLock> findByUsernameAndProductId(String username, Long productId);
	List<CartLock> findByUsername(String username);
	void deleteByUsernameAndProductId(String username, Long productId);
}
