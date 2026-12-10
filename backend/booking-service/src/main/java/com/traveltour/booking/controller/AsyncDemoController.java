package com.traveltour.booking.controller;

import com.traveltour.booking.messaging.EmailProducer;
import com.traveltour.booking.messaging.dto.EmailMessage;
import com.traveltour.booking.service.EmailService;
import jakarta.validation.Valid;
import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private static final Logger logger = LoggerFactory.getLogger(AsyncDemoController.class);
    private static final EmailMessage DEMO_EMAIL = new EmailMessage(
            "customer@example.com",
            "TravelTour order confirmation",
            "Your order has been received.");

    private final EmailService emailService;
    private final EmailProducer emailProducer;

    public AsyncDemoController(EmailService emailService, EmailProducer emailProducer) {
        this.emailService = emailService;
        this.emailProducer = emailProducer;
    }

    @PostMapping("/order/synchronous")
    public String createOrderSynchronously() {
        simulateOrderProcessing();
        emailService.sendEmailSynchronously();
        logger.info("Synchronous order response returned");
        return "Order created and confirmation email sent";
    }

    @PostMapping("/order/async")
    public String createOrderAsynchronously() {
        simulateOrderProcessing();
        emailService.sendEmailAsync();
        logger.info("Asynchronous order response returned");
        return "Order created; confirmation email is being sent";
    }

    @PostMapping("/order")
    public String createOrderWithRabbitMQ() {
        simulateOrderProcessing();
        emailProducer.sendEmail(DEMO_EMAIL);
        logger.info("Order confirmation queued");
        return "Order created; confirmation email queued";
    }

    @PostMapping("/message")
    public String publishStringMessage(@RequestBody String message) {
        if (message == null || message.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message must not be blank");
        }
        emailProducer.sendMessage(message);
        return "String message queued";
    }

    @PostMapping(value = "/email", consumes = MediaType.APPLICATION_JSON_VALUE)
    public String publishEmailMessage(@Valid @RequestBody EmailMessage message) {
        emailProducer.sendEmail(message);
        return "Email message queued";
    }

    private void simulateOrderProcessing() {
        logger.info("Starting order processing");
        logger.info("Request thread: {}", Thread.currentThread().getName());
        try {
            Thread.sleep(Duration.ofSeconds(1).toMillis());
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Order processing simulation was interrupted", exception);
        }
        logger.info("Order processing completed");
    }
}
