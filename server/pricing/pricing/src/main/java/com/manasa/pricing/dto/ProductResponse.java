package com.manasa.pricing.dto;

import lombok.Data;

@Data
public class ProductResponse {

    private Long id;
    private String name;
    private Double basePrice;
    private Integer demand;
    private Integer stock;
    private Double dynamicPrice;
}