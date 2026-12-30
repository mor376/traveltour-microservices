package com.traveltour.booking.messaging;

import com.traveltour.booking.config.RabbitMQConfig;
import com.traveltour.booking.messaging.dto.BookingCreatedMessage;
import com.traveltour.booking.messaging.dto.BookingCancelledMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class BookingEventPublisher {

    private static final Logger logger = LoggerFactory.getLogger(BookingEventPublisher.class);

    private final RabbitTemplate rabbitTemplate;

    public BookingEventPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishBookingCreated(BookingCreatedMessage message) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.BOOKING_EXCHANGE,
                RabbitMQConfig.BOOKING_CREATED_ROUTING_KEY,
                message,
                RabbitMQConfig.persistentMessage());
        logger.info("Published booking-created event for booking {}", message.bookingId());
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishBookingCancelled(BookingCancelledMessage message) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.BOOKING_EXCHANGE,
                RabbitMQConfig.BOOKING_CANCELLED_ROUTING_KEY,
                message,
                RabbitMQConfig.persistentMessage());
        logger.info("Published booking-cancelled event for booking {}", message.bookingId());
    }
}
