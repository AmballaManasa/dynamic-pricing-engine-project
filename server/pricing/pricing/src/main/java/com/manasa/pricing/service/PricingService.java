package com.manasa.pricing.service;

import org.springframework.stereotype.Service;

@Service
public class PricingService {

    public double calculatePrice(double basePrice, int demand, int stock) {

        double price = basePrice;

        // Demand impact
        if (demand > 90) {
            price += basePrice * 0.20; // 20% increase
        } else if (demand > 70) {
            price += basePrice * 0.10;
        }

        // Stock impact
        if (stock < 5) {
            price += basePrice * 0.15;
        } else if (stock < 10) {
            price += basePrice * 0.05;
        }

        return price;
    }
}