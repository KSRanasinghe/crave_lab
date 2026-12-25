package com.ksr.crave_lab_backend.config;

import com.ksr.crave_lab_backend.repo.BackofficeUserRepo;
import com.ksr.crave_lab_backend.security.JwtAuthenticationFilter;
import com.ksr.crave_lab_backend.security.JwtService;
import com.ksr.crave_lab_backend.security.WebSocketAuthInterceptor;
import com.ksr.crave_lab_backend.service.OrderLiveUpdates;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.messaging.converter.StringMessageConverter;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.support.AbstractPlatformTransactionManager;
import org.springframework.transaction.support.DefaultTransactionStatus;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.socket.WebSocketHttpHeaders;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;

import java.lang.reflect.Type;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

// Real server and real connections, but no database.
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT, classes = WebSocketLiveUpdateTest.TestApp.class, properties = {
        "jwt.secret=only-for-tests-only-for-tests-only-for-tests",
        "app.cors.allowed-origins=http://localhost:5174",
        "spring.autoconfigure.exclude=org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration,"
                + "org.springframework.boot.hibernate.autoconfigure.HibernateJpaAutoConfiguration,"
                + "org.springframework.boot.data.jpa.autoconfigure.DataJpaRepositoriesAutoConfiguration"})
class WebSocketLiveUpdateTest {

    @EnableAutoConfiguration
    @EnableTransactionManagement
    @Import({WebSocketConfig.class, WebSocketAuthInterceptor.class, OrderLiveUpdates.class,
            SecurityFilterConfig.class, JwtAuthenticationFilter.class, JwtService.class})
    static class TestApp {

        // Commits and rolls back like the real one, with nothing behind it.
        @Bean
        PlatformTransactionManager transactionManager() {
            return new AbstractPlatformTransactionManager() {
                @Override
                protected Object doGetTransaction() {
                    return new Object();
                }

                @Override
                protected void doBegin(Object transaction, TransactionDefinition definition) {
                }

                @Override
                protected void doCommit(DefaultTransactionStatus status) {
                }

                @Override
                protected void doRollback(DefaultTransactionStatus status) {
                }
            };
        }
    }

    private static final UUID STAFF_UUID = UUID.randomUUID();

    @MockitoBean
    private BackofficeUserRepo backofficeUserRepo;

    @LocalServerPort
    private int port;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private ApplicationEventPublisher events;

    @Autowired
    private PlatformTransactionManager transactionManager;

    private final BlockingQueue<String> received = new LinkedBlockingQueue<>();
    private final BlockingQueue<String> errors = new LinkedBlockingQueue<>();

    @BeforeEach
    void staffUserIsActive() {
        when(backofficeUserRepo.isLoginValid(STAFF_UUID, 0)).thenReturn(true);
    }

    @ParameterizedTest
    @ValueSource(strings = {"SUPER_ADMIN", "CASHIER", "KITCHEN"})
    void everyStaffRoleGetsTheSignal(String role) throws Exception {
        listen(connect(staffToken(role)), OrderLiveUpdates.STAFF_ORDERS);

        events.publishEvent(new OrderLiveUpdates.OrdersChanged());

        assertThat(received.poll(5, TimeUnit.SECONDS)).isEqualTo("changed");
    }

    @Test
    void signalWaitsUntilTheOrderIsSaved() throws Exception {
        listen(connect(staffToken("KITCHEN")), OrderLiveUpdates.STAFF_ORDERS);

        new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
            events.publishEvent(new OrderLiveUpdates.OrdersChanged());
            assertThat(pollBriefly(received)).isNull();
        });

        assertThat(received.poll(5, TimeUnit.SECONDS)).isEqualTo("changed");
    }

    @Test
    void noSignalWhenSavingFails() throws Exception {
        listen(connect(staffToken("KITCHEN")), OrderLiveUpdates.STAFF_ORDERS);

        new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
            events.publishEvent(new OrderLiveUpdates.OrdersChanged());
            status.setRollbackOnly();
        });

        assertThat(pollBriefly(received)).isNull();
    }

    @Test
    void connectingNeedsAValidToken() {
        assertThatThrownBy(() -> connect(null)).isNotNull();
        assertThatThrownBy(() -> connect("not-a-token")).isNotNull();
        assertThatThrownBy(() -> connect(staffToken("KITCHEN") + "x")).isNotNull();
    }

    @Test
    void customersCannotListenToStaffOrders() throws Exception {
        String customerToken = jwtService.generateAccessToken("customer", Map.of("type", "CUSTOMER"));

        listenRefused(connect(customerToken), OrderLiveUpdates.STAFF_ORDERS);
    }

    @ParameterizedTest
    @ValueSource(strings = {"/topic/**", "/topic/staff/*", "/topic/other"})
    void staffCannotListenToAnythingElse(String destination) throws Exception {
        listenRefused(connect(staffToken("CASHIER")), destination);
    }

    @Test
    void screensCannotSendSignals() throws Exception {
        listen(connect(staffToken("KITCHEN")), OrderLiveUpdates.STAFF_ORDERS);

        connect(staffToken("CASHIER")).send(OrderLiveUpdates.STAFF_ORDERS, "fake");

        assertThat(errors.poll(5, TimeUnit.SECONDS)).isNotNull();
        assertThat(pollBriefly(received)).isNull();
    }

    @Test
    void otherWebsitesCannotConnect() {
        assertThatThrownBy(() -> connect(staffToken("KITCHEN"), "http://evil.example")).isNotNull();
    }

    private String staffToken(String role) {
        return jwtService.generateAccessToken(STAFF_UUID.toString(), Map.of("type", "STAFF", "role", role));
    }

    private StompSession connect(String token) throws Exception {
        return connect(token, "http://localhost:5174");
    }

    private StompSession connect(String token, String origin) throws Exception {
        WebSocketStompClient client = new WebSocketStompClient(new StandardWebSocketClient());
        client.setMessageConverter(new StringMessageConverter());
        WebSocketHttpHeaders handshake = new WebSocketHttpHeaders();
        handshake.setOrigin(origin);
        StompHeaders headers = new StompHeaders();
        if (token != null) {
            headers.add("Authorization", "Bearer " + token);
        }
        return client.connectAsync("ws://localhost:" + port + "/ws", handshake, headers, new StompSessionHandlerAdapter() {
            @Override
            public void handleFrame(StompHeaders frame, Object payload) {
                errors.add("refused");
            }
        }).get(5, TimeUnit.SECONDS);
    }

    private void subscribe(StompSession session, String destination) {
        session.subscribe(destination, new StompSessionHandlerAdapter() {
            @Override
            public Type getPayloadType(StompHeaders headers) {
                return String.class;
            }

            @Override
            public void handleFrame(StompHeaders headers, Object payload) {
                received.add((String) payload);
            }
        });
    }

    // Gives the server a moment to register the subscription.
    private void listen(StompSession session, String destination) throws Exception {
        subscribe(session, destination);
        Thread.sleep(300);
        assertThat(errors).isEmpty();
    }

    private void listenRefused(StompSession session, String destination) throws Exception {
        subscribe(session, destination);
        assertThat(errors.poll(5, TimeUnit.SECONDS)).isNotNull();

        events.publishEvent(new OrderLiveUpdates.OrdersChanged());
        assertThat(pollBriefly(received)).isNull();
    }

    private String pollBriefly(BlockingQueue<String> queue) {
        try {
            return queue.poll(500, TimeUnit.MILLISECONDS);
        } catch (InterruptedException e) {
            throw new IllegalStateException(e);
        }
    }
}
