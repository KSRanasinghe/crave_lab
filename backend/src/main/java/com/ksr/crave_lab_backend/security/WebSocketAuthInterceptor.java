package com.ksr.crave_lab_backend.security;

import com.ksr.crave_lab_backend.model.enums.BackofficeRole;
import com.ksr.crave_lab_backend.service.OrderLiveUpdates;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.SimpMessageType;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.util.Arrays;
import java.util.List;

// Checks every message a screen sends over the WebSocket.
// Throwing here refuses the message and closes the connection.
@Component
@RequiredArgsConstructor
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    private static final List<String> STAFF_ROLES = Arrays.stream(BackofficeRole.values())
            .map(role -> "ROLE_" + role.name())
            .toList();

    private final JwtService jwtService;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) {
            return message;
        }

        SimpMessageType type = accessor.getMessageType();
        if (type == SimpMessageType.CONNECT) {
            accessor.setUser(authenticate(accessor));
        } else if (type == SimpMessageType.SUBSCRIBE && !maySubscribe(accessor)) {
            throw new MessagingException("Not allowed to listen to this");
        } else if (type == SimpMessageType.MESSAGE) {
            throw new MessagingException("Sending is not allowed");
        }
        return message;
    }

    // Browsers can't add a header to the WebSocket request itself, so the token comes in the first message.
    private Authentication authenticate(StompHeaderAccessor accessor) {
        String header = accessor.getFirstNativeHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new MessagingException("Login required");
        }
        try {
            return jwtService.authenticate(header.substring(7));
        } catch (Exception e) {
            throw new MessagingException("Login required");
        }
    }

    // Anything not listed here is refused.
    private boolean maySubscribe(StompHeaderAccessor accessor) {
        return OrderLiveUpdates.STAFF_ORDERS.equals(accessor.getDestination()) && isStaff(accessor.getUser());
    }

    private boolean isStaff(Principal user) {
        return user instanceof Authentication authentication
                && authentication.getAuthorities().stream().anyMatch(a -> STAFF_ROLES.contains(a.getAuthority()));
    }
}
