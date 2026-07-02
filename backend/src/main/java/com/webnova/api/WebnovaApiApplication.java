package com.webnova.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class WebnovaApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(WebnovaApiApplication.class, args);
    }
}
