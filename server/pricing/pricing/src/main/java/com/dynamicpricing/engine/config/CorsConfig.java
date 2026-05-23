package com.dynamicpricing.engine.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig {

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {

            @Override
            public void addCorsMappings(CorsRegistry registry) {

                registry.addMapping("/**")

                        .allowedOrigins("http://localhost:5173")
                        // ✅ FIX: frontend URL allowed (React Vite)

                        .allowedMethods("*")
                        // ✅ FIX: allows GET, POST, PUT, DELETE etc.

                        .allowedHeaders("*")
                        // ✅ FIX: allows JWT headers like Authorization

                        .allowCredentials(true);
                // ⚠️ FIX NOTE: required if using cookies / auth headers
            }
        };
    }
}