package com.traveltour.booking.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    @Bean
    @LoadBalanced
    public RestClient.Builder loadBalancedRestClientBuilder() {
        return RestClient.builder();
    }

    @Bean
    public RestClient tourRestClient(
            @LoadBalanced RestClient.Builder builder,
            @Value("${services.tour.url}") String tourServiceUrl) {
        return builder.clone()
                .baseUrl(tourServiceUrl)
                .build();
    }

    @Bean
    public RestClient customerRestClient(
            @LoadBalanced RestClient.Builder builder,
            @Value("${services.customer.url}") String customerServiceUrl) {
        return builder.clone()
                .baseUrl(customerServiceUrl)
                .build();
    }
}
