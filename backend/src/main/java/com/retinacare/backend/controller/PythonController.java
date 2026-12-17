
package com.retinacare.backend.controller;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class PythonController {

    private final RestClient pythonRestClient;

    public PythonController(RestClient pythonRestClient) {
        this.pythonRestClient = pythonRestClient;
    }

    @GetMapping("/api/python/health")
    public Map checkPythonService() {
        return pythonRestClient.get()
                .uri("/api/ai/health")
                .retrieve()
                .body(Map.class);
    }

    @PostMapping(
        value = "/api/python/predict",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public Map predictRetinopathy(
            @RequestParam("image") MultipartFile image
    ) throws IOException {

        ByteArrayResource imageResource =
                new ByteArrayResource(image.getBytes()) {
                    @Override
                    public String getFilename() {
                        return image.getOriginalFilename();
                    }
                };

        MultiValueMap<String, Object> body =
                new LinkedMultiValueMap<>();

        body.add("image", imageResource);

        return pythonRestClient.post()
                .uri("/api/ai/predict")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(body)
                .retrieve()
                .body(Map.class);
    }
}
