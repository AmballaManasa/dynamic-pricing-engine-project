package com.manasa.pricing.dto;

import lombok.Data;

@Data
public class ProductRequest {
    private String name;
    private Double basePrice;
    private Integer demand;
    private Integer stock;
}