package com.ksr.crave_lab_backend.config;

import com.ksr.crave_lab_backend.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

// Basic security rules for the whole app.
// - No sessions/cookies - we use JWTs, so every request must be stateless.
// - CSRF protection is for cookie-based logins, not relevant to a JWT API, so it's off.
// - Login endpoints are open to everyone (you need to be logged out to log in!).
// - Everything else currently requires being logged in - specific role
//   checks per endpoint are added once those endpoints exist.
// - CORS is enabled so the frontend apps (running on a different port) are
//   allowed to call this API from the browser.
// @EnableMethodSecurity turns on @PreAuthorize on controller methods,
// so specific endpoints can require a specific role (e.g. SUPER_ADMIN).
@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityFilterConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/backoffice/auth/**", "/api/auth/**", "/actuator/health", "/error").permitAll()
                        // Customers can see without logging in.
                        .requestMatchers(HttpMethod.GET, "/api/public/**").permitAll()
                        // The login token is checked by WebSocketAuthInterceptor instead.
                        .requestMatchers("/ws").permitAll()
                        .anyRequest().authenticated()
                )
                // Without this, an unauthenticated request gets Spring Security's
                // default 403 Forbidden. 401 Unauthorized is the correct status
                // here - it means "log in first", not "you're logged in but not allowed".
                .exceptionHandling(exceptions -> exceptions.authenticationEntryPoint(
                        (request, response, authException) ->
                                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Authentication required")
                ))
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    private CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(allowedOrigins.split(",")));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
