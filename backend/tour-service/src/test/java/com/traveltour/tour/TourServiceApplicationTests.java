package com.traveltour.tour;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
		"spring.rabbitmq.dynamic=false",
		"spring.rabbitmq.listener.simple.auto-startup=false"
})
class TourServiceApplicationTests {

	@Test
	void contextLoads() {
	}

}
