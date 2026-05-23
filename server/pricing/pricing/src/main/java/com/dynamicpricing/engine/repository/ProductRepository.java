package com.dynamicpricing.engine.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dynamicpricing.engine.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

}
