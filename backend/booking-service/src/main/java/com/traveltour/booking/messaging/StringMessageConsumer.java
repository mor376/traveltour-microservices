package com.traveltour.booking.messaging;

import com.traveltour.booking.config.RabbitMQConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class StringMessageConsumer {

    private static final Logger logger = LoggerFactory.getLogger(StringMessageConsumer.class);

    @RabbitListener(queues = RabbitMQConfig.STRING_QUEUE)
    public void receiveMessage(String message) {
        logger.info("Consumer received String message: {}", message);
    }
}
