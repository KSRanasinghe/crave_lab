package com.ksr.crave_lab_backend.security;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

// Runs on every request, before it reaches a controller.
// Reads the "Authorization: Bearer <token>" header. If it's a valid JWT,
// tells Spring Security who is making the request (and their role, if
// they're staff). If there's no token, or it's invalid/expired, or the
// staff user was deactivated, the request just continues as "not logged
// in" - the access rules in SecurityFilterConfig then decide whether
// that's actually allowed.
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            try {
                SecurityContextHolder.getContext().setAuthentication(jwtService.authenticate(token));
            } catch (JwtException | AuthenticationException | IllegalArgumentException e) {
                // A database error is not caught, so it never looks like "logged out".
                log.debug("Ignoring unusable JWT: {}", e.getMessage());
            }
        }

        filterChain.doFilter(request, response);
    }
}
