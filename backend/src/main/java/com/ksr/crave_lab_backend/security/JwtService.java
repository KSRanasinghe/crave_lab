package com.ksr.crave_lab_backend.security;

import com.ksr.crave_lab_backend.repo.BackofficeUserRepo;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.UUID;

// Creates and reads short-lived JWT access tokens.
// Shared by both the customer side and the back office side - the claims
// passed in (e.g. "role" for staff) are what differ, not this logic itself.
@Service
@RequiredArgsConstructor
public class JwtService {

    private final BackofficeUserRepo backofficeUserRepo;

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.access-token-expiration}")
    private long accessTokenExpirationMs;

    private SecretKey signingKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    // subject = the logged-in user's public uuid. extraClaims = anything else
    // to store in the token, e.g. {"role": "SUPER_ADMIN"} for staff.
    public String generateAccessToken(String subject, Map<String, Object> extraClaims) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + accessTokenExpirationMs);

        return Jwts.builder()
                .subject(subject)
                .claims(extraClaims)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(signingKey())
                .compact();
    }

    // Turns a valid token into the logged-in user. Used for normal requests and the WebSocket.
    public Authentication authenticate(String token) {
        Claims claims = parseClaims(token);
        String role = claims.get("role", String.class);

        // A staff token can outlive the account or its password, so check it still counts.
        if (role != null) {
            Integer tokenVersion = claims.get("tokenVersion", Integer.class);
            if (!backofficeUserRepo.isLoginValid(UUID.fromString(claims.getSubject()), tokenVersion == null ? 0 : tokenVersion)) {
                throw new DisabledException("This staff login has ended");
            }
        }

        // Only staff tokens carry a role. A customer token has no role,
        // so it just gets no authorities - they're "logged in" but not staff.
        List<GrantedAuthority> authorities = role != null
                ? List.of(new SimpleGrantedAuthority("ROLE_" + role))
                : List.of();
        return new UsernamePasswordAuthenticationToken(claims.getSubject(), null, authorities);
    }

    // Reads and verifies a token. Throws an exception if the signature is
    // invalid or the token has expired - the caller treats that as "not logged in".
    public Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
