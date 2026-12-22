package com.ksr.crave_lab_backend.util;

import java.security.SecureRandom;
import java.util.Base64;

// Generates the random secret value stored for a refresh token (see PRD
// 3.3) - shared by the customer and backoffice refresh token services,
// since both tables generate the same kind of value.
public class RefreshTokenUtil {

    private static final SecureRandom RANDOM = new SecureRandom();

    private RefreshTokenUtil() {
    }

    // A long random string - not a JWT, just a secret value stored in the
    // database so we can look it up, check it, and revoke it on rotation.
    public static String generateTokenValue() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
