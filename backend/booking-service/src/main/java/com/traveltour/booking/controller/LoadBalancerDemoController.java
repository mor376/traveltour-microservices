package com.traveltour.booking.controller;

import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

@RestController
@RequestMapping("/api/test")
public class LoadBalancerDemoController {

    private final RestClient restClient;

    public LoadBalancerDemoController(@LoadBalanced RestClient.Builder builder) {
        this.restClient = builder.build();
    }

    @GetMapping("/tour")
    public String testTour() {
        return restClient.get()
                .uri("http://tour-service/api/tours/instance")
                .retrieve()
                .body(String.class);
    }

    @GetMapping("/customer")
    public String testCustomer() {
        return restClient.get()
                .uri("http://customer-service/api/customers/instance")
                .retrieve()
                .body(String.class);
    }
}
