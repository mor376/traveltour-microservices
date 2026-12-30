package com.traveltour.booking.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.amqp.core.MessagePostProcessor;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EMAIL_QUEUE = "booking.email.queue";
    public static final String STRING_QUEUE = "booking.demo.string.queue";
    public static final String BOOKING_EXCHANGE = "booking.events";
    public static final String BOOKING_CREATED_QUEUE = "tour.booking.created.queue";
    public static final String BOOKING_CREATED_ROUTING_KEY = "booking.created";
    public static final String BOOKING_CANCELLED_QUEUE = "tour.booking.cancelled.queue";
    public static final String BOOKING_CANCELLED_ROUTING_KEY = "booking.cancelled";

    public static MessagePostProcessor persistentMessage() {
        return message -> {
            message.getMessageProperties().setDeliveryMode(MessageDeliveryMode.PERSISTENT);
            return message;
        };
    }

    @Bean
    Queue emailQueue() {
        return new Queue(EMAIL_QUEUE, true);
    }

    @Bean
    Queue stringMessageQueue() {
        return new Queue(STRING_QUEUE, true);
    }

    @Bean
    Queue bookingCreatedQueue() {
        return new Queue(BOOKING_CREATED_QUEUE, true);
    }

    @Bean
    Queue bookingCancelledQueue() {
        return new Queue(BOOKING_CANCELLED_QUEUE, true);
    }

    @Bean
    DirectExchange bookingEventsExchange() {
        return new DirectExchange(BOOKING_EXCHANGE, true, false);
    }

    @Bean
    Binding bookingCreatedBinding(
            @Qualifier("bookingCreatedQueue") Queue queue,
            @Qualifier("bookingEventsExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(BOOKING_CREATED_ROUTING_KEY);
    }

    @Bean
    Binding bookingCancelledBinding(
            @Qualifier("bookingCancelledQueue") Queue queue,
            @Qualifier("bookingEventsExchange") DirectExchange exchange) {
        return BindingBuilder.bind(queue).to(exchange).with(BOOKING_CANCELLED_ROUTING_KEY);
    }

    @Bean
    JacksonJsonMessageConverter jsonMessageConverter() {
        return new JacksonJsonMessageConverter();
    }

    @Bean
    RabbitTemplate rabbitTemplate(
            ConnectionFactory connectionFactory,
            JacksonJsonMessageConverter jsonMessageConverter) {
        RabbitTemplate rabbitTemplate = new RabbitTemplate(connectionFactory);
        rabbitTemplate.setMessageConverter(jsonMessageConverter);
        return rabbitTemplate;
    }
}
