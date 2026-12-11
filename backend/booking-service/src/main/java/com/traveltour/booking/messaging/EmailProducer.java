package com.traveltour.booking.messaging;

import com.traveltour.booking.config.RabbitMQConfig;
import com.traveltour.booking.messaging.dto.EmailMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class EmailProducer {

    private final RabbitTemplate rabbitTemplate;

    public EmailProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendMessage(String message) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.STRING_QUEUE,
                (Object) message,
                RabbitMQConfig.persistentMessage());
    }

    public void sendEmail(EmailMessage message) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EMAIL_QUEUE,
                (Object) message,
                RabbitMQConfig.persistentMessage());
    }
}
