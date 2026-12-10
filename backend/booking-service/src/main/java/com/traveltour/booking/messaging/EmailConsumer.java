package com.traveltour.booking.messaging;

import com.traveltour.booking.config.RabbitMQConfig;
import com.traveltour.booking.messaging.dto.EmailMessage;
import com.traveltour.booking.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EmailConsumer {

    private static final Logger logger = LoggerFactory.getLogger(EmailConsumer.class);

    private final EmailService emailService;

    public EmailConsumer(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = RabbitMQConfig.EMAIL_QUEUE)
    public void receiveEmail(EmailMessage message) {
        logger.info("Consumer received confirmation for {}", message.recipient());
        emailService.sendEmail(message);
    }
}
