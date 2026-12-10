package com.traveltour.booking.service;

import com.traveltour.booking.messaging.dto.EmailMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    public void sendEmail(EmailMessage message) {
        logger.info("Starting confirmation email to {}", message.recipient());
        logger.info("Email thread: {}", Thread.currentThread().getName());
        pauseForSimulation();
        logger.info("Confirmation email sent to {}", message.recipient());
    }

    @Async
    public void sendEmailAsync() {
        sendEmail(new EmailMessage(
                "customer@example.com",
                "TravelTour order confirmation",
                "Your order has been received."));
    }

    public void sendEmailSynchronously() {
        sendEmail(new EmailMessage(
                "customer@example.com",
                "TravelTour order confirmation",
                "Your order has been received."));
    }

    private void pauseForSimulation() {
        try {
            Thread.sleep(5000);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Email simulation was interrupted", exception);
        }
    }
}
