package com.traveltour.customer.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/customers")
public class CustomerInstanceController {

    private final String port;

    public CustomerInstanceController(@Value("${server.port:8083}") String port) {
        this.port = port;
    }

    @GetMapping("/instance")
    public String getInstance() {
        return "Customer Service - Port: " + port;
    }
}
