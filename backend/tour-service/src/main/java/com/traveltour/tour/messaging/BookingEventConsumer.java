package com.traveltour.tour.messaging;

import com.traveltour.tour.config.RabbitMQConfig;
import com.traveltour.tour.messaging.dto.BookingCreatedMessage;
import com.traveltour.tour.messaging.dto.BookingCancelledMessage;
import com.traveltour.tour.service.TourBookingEventService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class BookingEventConsumer {

    private final TourBookingEventService bookingEventService;

    public BookingEventConsumer(TourBookingEventService bookingEventService) {
        this.bookingEventService = bookingEventService;
    }

    @RabbitListener(queues = RabbitMQConfig.BOOKING_CREATED_QUEUE)
    public void receiveBookingCreated(BookingCreatedMessage message) {
        bookingEventService.recordBooking(message);
    }

    @RabbitListener(queues = RabbitMQConfig.BOOKING_CANCELLED_QUEUE)
    public void receiveBookingCancelled(BookingCancelledMessage message) {
        bookingEventService.recordCancellation(message);
    }
}
