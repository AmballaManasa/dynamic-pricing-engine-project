package com.manasa.pricing.service;

import com.manasa.pricing.entity.Product;
import com.manasa.pricing.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // CREATE PRODUCT
    public Product saveProduct(Product product) {

        double price = product.getBasePrice();

        // RULE 1: Demand Rule
        if (product.getDemand() > 80) {
            price += 200;
        }

        // RULE 2: Stock Scarcity Rule
        if (product.getStock() < 10) {
            price += 100;
        }

        // RULE 3: Extra Percentage Rule (real dynamic behavior)
        if (product.getStock() < 10 && product.getDemand() > 80) {
            price += price * 0.15;
        }

        product.setDynamicPrice(price);

        return productRepository.save(product);
    }

    // GET ALL
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // GET BY ID
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    // UPDATE PRODUCT
    public Product updateProduct(Long id, Product updatedProduct) {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        product.setName(updatedProduct.getName());
        product.setBasePrice(updatedProduct.getBasePrice());
        product.setDemand(updatedProduct.getDemand());
        product.setStock(updatedProduct.getStock());

        double price = updatedProduct.getBasePrice();

        if (updatedProduct.getDemand() > 80) {
            price += 200;
        }

        if (updatedProduct.getStock() < 10) {
            price += 100;
        }

        if (updatedProduct.getStock() < 10 && updatedProduct.getDemand() > 80) {
            price += price * 0.15;
        }

        product.setDynamicPrice(price);

        return productRepository.save(product);
    }

    // DELETE
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}