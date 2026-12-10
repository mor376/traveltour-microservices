package com.traveltour.booking;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
		"spring.datasource.url=jdbc:h2:mem:booking-test;MODE=MSSQLServer;DB_CLOSE_DELAY=-1",
		"spring.datasource.driver-class-name=org.h2.Driver",
		"spring.datasource.username=sa",
		"spring.datasource.password=",
		"spring.rabbitmq.dynamic=false",
		"spring.rabbitmq.listener.simple.auto-startup=false"
})
class BookingServiceApplicationTests {

	@Test
	void contextLoads() {
	}

}
