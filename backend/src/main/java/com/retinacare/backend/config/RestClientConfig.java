
package com.retinacare.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    @Bean
    public RestClient pythonRestClient() {
        return RestClient.builder()
                .baseUrl("https://voicing-euphemism-starfish.ngrok-free.dev")
                .defaultHeader("ngrok-skip-browser-warning", "true")
                .build();
    }
}
