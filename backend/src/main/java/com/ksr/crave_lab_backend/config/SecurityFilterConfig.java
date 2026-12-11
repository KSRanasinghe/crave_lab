package com.ksr.crave_lab_backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

// Basic security rules for the whole app.
// - No sessions/cookies - we use JWTs, so every request must be stateless.
// - CSRF protection is for cookie-based logins, not relevant to a JWT API, so it's off.
// - Login endpoints are open to everyone (you need to be logged out to log in!).
// - Everything else currently requires being logged in - specific role
//   checks per endpoint are added once those endpoints exist.
@Configuration
public class SecurityFilterConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/backoffice/auth/**", "/api/auth/**", "/actuator/health", "/error").permitAll()
                        .anyRequest().authenticated()
                );

        return http.build();
    }
}
