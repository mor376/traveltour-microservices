package com.traveltour.booking.controller;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.traveltour.booking.exception.GlobalExceptionHandler;
import com.traveltour.booking.messaging.EmailProducer;
import com.traveltour.booking.messaging.dto.EmailMessage;
import com.traveltour.booking.service.EmailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

class AsyncDemoControllerTest {

    private EmailService emailService;
    private EmailProducer emailProducer;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        emailService = mock(EmailService.class);
        emailProducer = mock(EmailProducer.class);
        LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();
        mockMvc = MockMvcBuilders
                .standaloneSetup(new AsyncDemoController(emailService, emailProducer))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setValidator(validator)
                .build();
    }

    @Test
    void synchronousEndpointDelegatesToEmailService() throws Exception {
        mockMvc.perform(post("/api/demo/order/synchronous"))
                .andExpect(status().isOk())
                .andExpect(content().string("Order created and confirmation email sent"));

        verify(emailService).sendEmailSynchronously();
    }

    @Test
    void asynchronousEndpointDelegatesToEmailService() throws Exception {
        mockMvc.perform(post("/api/demo/order/async"))
                .andExpect(status().isOk())
                .andExpect(content().string("Order created; confirmation email is being sent"));

        verify(emailService).sendEmailAsync();
    }

    @Test
    void stringEndpointRejectsBlankMessage() throws Exception {
        mockMvc.perform(post("/api/demo/message")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content(" "))
                .andExpect(status().isBadRequest());
    }

    @Test
    void emailEndpointRejectsMissingRequiredField() throws Exception {
        mockMvc.perform(post("/api/demo/email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "recipient": "",
                                  "subject": "Lab04",
                                  "body": "Test"
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void stringEndpointQueuesValidMessage() throws Exception {
        mockMvc.perform(post("/api/demo/message")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("Lab04 String test"))
                .andExpect(status().isOk())
                .andExpect(content().string("String message queued"));

        verify(emailProducer).sendMessage("Lab04 String test");
    }

    @Test
    void emailEndpointQueuesValidJsonMessage() throws Exception {
        mockMvc.perform(post("/api/demo/email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "recipient": "customer@example.com",
                                  "subject": "Lab04 JSON test",
                                  "body": "RabbitMQ JSON payload"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(content().string("Email message queued"));

        verify(emailProducer).sendEmail(new EmailMessage(
                "customer@example.com",
                "Lab04 JSON test",
                "RabbitMQ JSON payload"));
    }
}
