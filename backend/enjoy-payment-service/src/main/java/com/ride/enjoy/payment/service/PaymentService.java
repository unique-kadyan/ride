package com.ride.enjoy.payment.service;

import com.razorpay.Order;
import com.razorpay.Payment;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Refund;
import com.razorpay.Utils;
import com.ride.enjoy.payment.config.KafkaConfig;
import com.ride.enjoy.payment.config.RazorpayConfig;
import com.ride.enjoy.payment.dto.*;
import com.ride.enjoy.payment.entity.Transaction;
import com.ride.enjoy.payment.entity.Wallet;
import com.ride.enjoy.payment.enums.*;
import com.ride.enjoy.payment.exception.InsufficientBalanceException;
import com.ride.enjoy.payment.exception.PaymentNotFoundException;
import com.ride.enjoy.payment.exception.PaymentProcessingException;
import com.ride.enjoy.payment.repository.PaymentRepository;
import com.ride.enjoy.payment.repository.TransactionRepository;
import com.ride.enjoy.payment.repository.WalletRepository;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final PaymentRepository paymentRepository;
    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final RazorpayClient razorpayClient;
    private final RazorpayConfig razorpayConfig;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public PaymentService(
            PaymentRepository paymentRepository,
            WalletRepository walletRepository,
            TransactionRepository transactionRepository,
            RazorpayClient razorpayClient,
            RazorpayConfig razorpayConfig,
            KafkaTemplate<String, Object> kafkaTemplate) {
        this.paymentRepository = paymentRepository;
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.razorpayClient = razorpayClient;
        this.razorpayConfig = razorpayConfig;
        this.kafkaTemplate = kafkaTemplate;
    }

    @Transactional
    public PaymentResponse initiatePayment(PaymentInitiateRequest request) {
        log.info("Initiating payment for user {} amount {}", request.getUserId(), request.getAmount());

        // Handle wallet payment separately
        if (request.getPaymentMethod() == PaymentMethod.WALLET) {
            return processWalletPayment(request);
        }

        // Handle cash payment - just record it
        if (request.getPaymentMethod() == PaymentMethod.CASH) {
            return processCashPayment(request);
        }

        // For UPI, Card - create Razorpay order
        try {
            String orderId = "order_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", request.getAmount().multiply(BigDecimal.valueOf(100)).intValue()); // Amount in paise
            orderRequest.put("currency", razorpayConfig.getCurrency());
            orderRequest.put("receipt", orderId);

            Order razorpayOrder = razorpayClient.orders.create(orderRequest);

            com.ride.enjoy.payment.entity.Payment payment = new com.ride.enjoy.payment.entity.Payment();
            payment.setUserId(request.getUserId());
            payment.setRideId(request.getRideId());
            payment.setOrderId(orderId);
            payment.setRazorpayOrderId(razorpayOrder.get("id"));
            payment.setAmount(request.getAmount());
            payment.setPaymentMethod(request.getPaymentMethod());
            payment.setDescription(request.getDescription());
            payment.setStatus(PaymentStatus.INITIATED);

            if (request.getUpiVpa() != null) {
                payment.setUpiVpa(request.getUpiVpa());
            }

            payment = paymentRepository.save(payment);

            PaymentResponse response = PaymentResponse.fromEntity(payment);
            log.info("Payment initiated successfully with order ID: {}", orderId);
            return response;

        } catch (RazorpayException e) {
            log.error("Razorpay error while initiating payment", e);
            throw new PaymentProcessingException("Failed to initiate payment: " + e.getMessage(), e);
        }
    }

    private PaymentResponse processWalletPayment(PaymentInitiateRequest request) {
        Wallet wallet = walletRepository.findByUserIdWithLock(request.getUserId())
                .orElseThrow(() -> new PaymentProcessingException("Wallet not found for user"));

        if (!wallet.canDebit(request.getAmount())) {
            throw new InsufficientBalanceException("Insufficient wallet balance");
        }

        String orderId = "wallet_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        BigDecimal balanceBefore = wallet.getBalance();
        wallet.debit(request.getAmount());
        walletRepository.save(wallet);

        com.ride.enjoy.payment.entity.Payment payment = new com.ride.enjoy.payment.entity.Payment();
        payment.setUserId(request.getUserId());
        payment.setRideId(request.getRideId());
        payment.setOrderId(orderId);
        payment.setAmount(request.getAmount());
        payment.setPaymentMethod(PaymentMethod.WALLET);
        payment.setDescription(request.getDescription());
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaidAt(LocalDateTime.now());
        payment = paymentRepository.save(payment);

        // Record transaction
        Transaction transaction = new Transaction();
        transaction.setTransactionId("txn_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        transaction.setUserId(request.getUserId());
        transaction.setWalletId(wallet.getId());
        transaction.setPaymentId(payment.getId());
        transaction.setRideId(request.getRideId());
        transaction.setType(TransactionType.WALLET_DEBIT);
        transaction.setStatus(TransactionStatus.COMPLETED);
        transaction.setAmount(request.getAmount());
        transaction.setBalanceBefore(balanceBefore);
        transaction.setBalanceAfter(wallet.getBalance());
        transaction.setDescription("Payment for ride");
        transaction.setCompletedAt(LocalDateTime.now());
        transactionRepository.save(transaction);

        // Publish event
        kafkaTemplate.send(KafkaConfig.PAYMENT_COMPLETED_TOPIC, PaymentResponse.fromEntity(payment));

        return PaymentResponse.fromEntity(payment);
    }

    private PaymentResponse processCashPayment(PaymentInitiateRequest request) {
        String orderId = "cash_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        com.ride.enjoy.payment.entity.Payment payment = new com.ride.enjoy.payment.entity.Payment();
        payment.setUserId(request.getUserId());
        payment.setRideId(request.getRideId());
        payment.setOrderId(orderId);
        payment.setAmount(request.getAmount());
        payment.setPaymentMethod(PaymentMethod.CASH);
        payment.setDescription(request.getDescription());
        payment.setStatus(PaymentStatus.INITIATED); // Will be marked completed when driver confirms
        payment = paymentRepository.save(payment);

        return PaymentResponse.fromEntity(payment);
    }

    @Transactional
    public PaymentResponse verifyPayment(PaymentVerifyRequest request) {
        log.info("Verifying payment for order ID: {}", request.getOrderId());

        com.ride.enjoy.payment.entity.Payment payment = paymentRepository.findByOrderId(request.getOrderId())
                .orElseThrow(() -> new PaymentNotFoundException("Payment not found for order: " + request.getOrderId()));

        try {
            // Verify signature
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", payment.getRazorpayOrderId());
            options.put("razorpay_payment_id", request.getRazorpayPaymentId());
            options.put("razorpay_signature", request.getRazorpaySignature());

            boolean isValid = Utils.verifyPaymentSignature(options, razorpayConfig.getKeySecret());

            if (!isValid) {
                payment.setStatus(PaymentStatus.FAILED);
                payment.setFailureReason("Invalid payment signature");
                paymentRepository.save(payment);
                kafkaTemplate.send(KafkaConfig.PAYMENT_FAILED_TOPIC, PaymentResponse.fromEntity(payment));
                throw new PaymentProcessingException("Payment verification failed: Invalid signature");
            }

            // Fetch payment details from Razorpay
            Payment razorpayPayment = razorpayClient.payments.fetch(request.getRazorpayPaymentId());

            payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
            payment.setRazorpaySignature(request.getRazorpaySignature());
            payment.setStatus(PaymentStatus.COMPLETED);
            payment.setPaidAt(LocalDateTime.now());

            // Store card/UPI details if available
            String method = razorpayPayment.get("method");
            if ("card".equals(method)) {
                JSONObject card = razorpayPayment.get("card");
                if (card != null) {
                    payment.setCardLastFour(card.optString("last4"));
                    payment.setCardNetwork(card.optString("network"));
                    payment.setCardType(card.optString("type"));
                }
            } else if ("upi".equals(method)) {
                payment.setUpiVpa(razorpayPayment.get("vpa"));
            }

            payment = paymentRepository.save(payment);

            // Record transaction
            Transaction transaction = new Transaction();
            transaction.setTransactionId("txn_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
            transaction.setUserId(payment.getUserId());
            transaction.setPaymentId(payment.getId());
            transaction.setRideId(payment.getRideId());
            transaction.setType(TransactionType.RIDE_PAYMENT);
            transaction.setStatus(TransactionStatus.COMPLETED);
            transaction.setAmount(payment.getAmount());
            transaction.setDescription("Ride payment via " + payment.getPaymentMethod());
            transaction.setReferenceId(request.getRazorpayPaymentId());
            transaction.setCompletedAt(LocalDateTime.now());
            transactionRepository.save(transaction);

            // Publish event
            kafkaTemplate.send(KafkaConfig.PAYMENT_COMPLETED_TOPIC, PaymentResponse.fromEntity(payment));

            log.info("Payment verified successfully for order ID: {}", request.getOrderId());
            return PaymentResponse.fromEntity(payment);

        } catch (RazorpayException e) {
            log.error("Razorpay error while verifying payment", e);
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason(e.getMessage());
            paymentRepository.save(payment);
            kafkaTemplate.send(KafkaConfig.PAYMENT_FAILED_TOPIC, PaymentResponse.fromEntity(payment));
            throw new PaymentProcessingException("Payment verification failed: " + e.getMessage(), e);
        }
    }

    public List<PaymentResponse> getUserPaymentHistory(Long userId) {
        return paymentRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(PaymentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public PaymentResponse processRefund(RefundRequest request) {
        log.info("Processing refund for payment: {}", request.getPaymentIdOrOrderId());

        com.ride.enjoy.payment.entity.Payment payment = paymentRepository.findByOrderId(request.getPaymentIdOrOrderId())
                .orElseGet(() -> paymentRepository.findByRazorpayPaymentId(request.getPaymentIdOrOrderId())
                        .orElseThrow(() -> new PaymentNotFoundException("Payment not found: " + request.getPaymentIdOrOrderId())));

        if (payment.getStatus() != PaymentStatus.COMPLETED) {
            throw new PaymentProcessingException("Cannot refund payment with status: " + payment.getStatus());
        }

        // For wallet payments, credit back to wallet
        if (payment.getPaymentMethod() == PaymentMethod.WALLET) {
            return processWalletRefund(payment, request);
        }

        // For cash payments
        if (payment.getPaymentMethod() == PaymentMethod.CASH) {
            payment.setStatus(PaymentStatus.REFUNDED);
            payment.setRefundedAmount(request.getAmount());
            payment.setRefundReason(request.getReason());
            payment.setRefundedAt(LocalDateTime.now());
            payment = paymentRepository.save(payment);
            return PaymentResponse.fromEntity(payment);
        }

        // For Razorpay payments
        try {
            BigDecimal refundAmount = request.isFullRefund() ? payment.getAmount() : request.getAmount();

            JSONObject refundRequest = new JSONObject();
            refundRequest.put("amount", refundAmount.multiply(BigDecimal.valueOf(100)).intValue());
            refundRequest.put("speed", "normal");
            refundRequest.put("notes", new JSONObject().put("reason", request.getReason()));

            Refund refund = razorpayClient.payments.refund(payment.getRazorpayPaymentId(), refundRequest);

            payment.setRefundId(refund.get("id"));
            payment.setRefundedAmount(payment.getRefundedAmount().add(refundAmount));
            payment.setRefundReason(request.getReason());
            payment.setRefundedAt(LocalDateTime.now());

            if (payment.getRefundedAmount().compareTo(payment.getAmount()) >= 0) {
                payment.setStatus(PaymentStatus.REFUNDED);
            } else {
                payment.setStatus(PaymentStatus.PARTIALLY_REFUNDED);
            }

            payment = paymentRepository.save(payment);

            // Record refund transaction
            Transaction transaction = new Transaction();
            transaction.setTransactionId("txn_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
            transaction.setUserId(payment.getUserId());
            transaction.setPaymentId(payment.getId());
            transaction.setRideId(payment.getRideId());
            transaction.setType(TransactionType.RIDE_REFUND);
            transaction.setStatus(TransactionStatus.COMPLETED);
            transaction.setAmount(refundAmount);
            transaction.setDescription("Refund: " + request.getReason());
            transaction.setReferenceId(refund.get("id"));
            transaction.setCompletedAt(LocalDateTime.now());
            transactionRepository.save(transaction);

            // Publish event
            kafkaTemplate.send(KafkaConfig.REFUND_PROCESSED_TOPIC, PaymentResponse.fromEntity(payment));

            log.info("Refund processed successfully for payment: {}", request.getPaymentIdOrOrderId());
            return PaymentResponse.fromEntity(payment);

        } catch (RazorpayException e) {
            log.error("Razorpay error while processing refund", e);
            throw new PaymentProcessingException("Refund failed: " + e.getMessage(), e);
        }
    }

    private PaymentResponse processWalletRefund(com.ride.enjoy.payment.entity.Payment payment, RefundRequest request) {
        Wallet wallet = walletRepository.findByUserIdWithLock(payment.getUserId())
                .orElseThrow(() -> new PaymentProcessingException("Wallet not found for user"));

        BigDecimal refundAmount = request.isFullRefund() ? payment.getAmount() : request.getAmount();
        BigDecimal balanceBefore = wallet.getBalance();
        wallet.credit(refundAmount);
        walletRepository.save(wallet);

        payment.setRefundedAmount(payment.getRefundedAmount().add(refundAmount));
        payment.setRefundReason(request.getReason());
        payment.setRefundedAt(LocalDateTime.now());
        payment.setStatus(payment.getRefundedAmount().compareTo(payment.getAmount()) >= 0
                ? PaymentStatus.REFUNDED : PaymentStatus.PARTIALLY_REFUNDED);
        payment = paymentRepository.save(payment);

        // Record refund transaction
        Transaction transaction = new Transaction();
        transaction.setTransactionId("txn_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        transaction.setUserId(payment.getUserId());
        transaction.setWalletId(wallet.getId());
        transaction.setPaymentId(payment.getId());
        transaction.setRideId(payment.getRideId());
        transaction.setType(TransactionType.RIDE_REFUND);
        transaction.setStatus(TransactionStatus.COMPLETED);
        transaction.setAmount(refundAmount);
        transaction.setBalanceBefore(balanceBefore);
        transaction.setBalanceAfter(wallet.getBalance());
        transaction.setDescription("Refund to wallet: " + request.getReason());
        transaction.setCompletedAt(LocalDateTime.now());
        transactionRepository.save(transaction);

        // Publish events
        kafkaTemplate.send(KafkaConfig.REFUND_PROCESSED_TOPIC, PaymentResponse.fromEntity(payment));
        kafkaTemplate.send(KafkaConfig.WALLET_UPDATED_TOPIC, WalletResponse.fromEntity(wallet));

        return PaymentResponse.fromEntity(payment);
    }

    public PaymentResponse getPaymentByOrderId(String orderId) {
        return paymentRepository.findByOrderId(orderId)
                .map(PaymentResponse::fromEntity)
                .orElseThrow(() -> new PaymentNotFoundException("Payment not found for order: " + orderId));
    }

    @Transactional
    public void confirmCashPayment(String orderId) {
        com.ride.enjoy.payment.entity.Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new PaymentNotFoundException("Payment not found for order: " + orderId));

        if (payment.getPaymentMethod() != PaymentMethod.CASH) {
            throw new PaymentProcessingException("Payment is not a cash payment");
        }

        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);

        kafkaTemplate.send(KafkaConfig.PAYMENT_COMPLETED_TOPIC, PaymentResponse.fromEntity(payment));
    }
}
