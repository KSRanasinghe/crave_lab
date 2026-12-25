package com.ksr.crave_lab_backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

// Template for a real SMS gateway (e.g. Text.lk, Notify.lk, Twilio) - see
// PRD 2/3.1. Not wired up to an actual provider yet; set sms.api.* and
// fill in the RestClient call below once a real gateway is obtained.
@Slf4j
@Service
@Profile("prod")
public class GatewaySmsService implements SmsService {

    private final RestClient restClient = RestClient.create();

    @Value("${sms.api.key}")
    private String apiKey;

    @Value("${sms.sender.id}")
    private String senderId;

    @Value("${sms.api.url}")
    private String apiUrl;

    @Override
    @Async
    public void sendOtp(String phoneNumber, String otpCode) {
        log.info("Sending OTP to {} via gateway at {}", phoneNumber, apiUrl);
        // TODO: call the real gateway, e.g.
        // restClient.post().uri(apiUrl)
        //         .header("Authorization", "Bearer " + apiKey)
        //         .body(Map.of("to", phoneNumber, "from", senderId, "message", "Your OTP is " + otpCode))
        //         .retrieve();
    }
}
