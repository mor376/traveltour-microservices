package com.traveltour.booking.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    @Bean
    public RestClient tourRestClient(@Value("${services.tour.url}") String tourServiceUrl) {
        return RestClient.builder()
                .baseUrl(tourServiceUrl)
                .build();
    }

    @Bean
    public RestClient customerRestClient(@Value("${services.customer.url}") String customerServiceUrl) {
        return RestClient.builder()
                .baseUrl(customerServiceUrl)
                .build();
    }
}
