package com.ride.enjoy.payment.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.ride.enjoy.payment.config.KafkaConfig;
import com.ride.enjoy.payment.config.RazorpayConfig;
import com.ride.enjoy.payment.dto.*;
import com.ride.enjoy.payment.entity.Payment;
import com.ride.enjoy.payment.entity.Transaction;
import com.ride.enjoy.payment.entity.Wallet;
import com.ride.enjoy.payment.enums.*;
import com.ride.enjoy.payment.exception.PaymentNotFoundException;
import com.ride.enjoy.payment.exception.PaymentProcessingException;
import com.ride.enjoy.payment.repository.PaymentRepository;
import com.ride.enjoy.payment.repository.TransactionRepository;
import com.ride.enjoy.payment.repository.WalletRepository;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class WalletService {

    private static final Logger log = LoggerFactory.getLogger(WalletService.class);

    private final WalletRepository walletRepository;
    private final PaymentRepository paymentRepository;
    private final TransactionRepository transactionRepository;
    private final RazorpayClient razorpayClient;
    private final RazorpayConfig razorpayConfig;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Value("${payment.wallet.min-topup-amount:100}")
    private BigDecimal minTopupAmount;

    @Value("${payment.wallet.max-topup-amount:10000}")
    private BigDecimal maxTopupAmount;

    @Value("${payment.wallet.max-balance:50000}")
    private BigDecimal maxBalance;

    public WalletService(
            WalletRepository walletRepository,
            PaymentRepository paymentRepository,
            TransactionRepository transactionRepository,
            RazorpayClient razorpayClient,
            RazorpayConfig razorpayConfig,
            KafkaTemplate<String, Object> kafkaTemplate) {
        this.walletRepository = walletRepository;
        this.paymentRepository = paymentRepository;
        this.transactionRepository = transactionRepository;
        this.razorpayClient = razorpayClient;
        this.razorpayConfig = razorpayConfig;
        this.kafkaTemplate = kafkaTemplate;
    }

    public WalletResponse getOrCreateWallet(Long userId) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseGet(() -> {
                    Wallet newWallet = new Wallet();
                    newWallet.setUserId(userId);
                    return walletRepository.save(newWallet);
                });
        return WalletResponse.fromEntity(wallet);
    }

    public WalletResponse getWallet(Long userId) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new PaymentNotFoundException("Wallet not found for user: " + userId));
        return WalletResponse.fromEntity(wallet);
    }

    @Transactional
    public PaymentResponse initiateTopup(WalletTopupRequest request) {
        log.info("Initiating wallet topup for user {} amount {}", request.getUserId(), request.getAmount());

        // Validate amount
        if (request.getAmount().compareTo(minTopupAmount) < 0) {
            throw new PaymentProcessingException("Minimum topup amount is " + minTopupAmount);
        }
        if (request.getAmount().compareTo(maxTopupAmount) > 0) {
            throw new PaymentProcessingException("Maximum topup amount is " + maxTopupAmount);
        }

        // Check wallet balance limit
        Wallet wallet = walletRepository.findByUserId(request.getUserId())
                .orElseGet(() -> {
                    Wallet newWallet = new Wallet();
                    newWallet.setUserId(request.getUserId());
                    return walletRepository.save(newWallet);
                });

        if (wallet.getBalance().add(request.getAmount()).compareTo(maxBalance) > 0) {
            throw new PaymentProcessingException("Topup would exceed maximum wallet balance of " + maxBalance);
        }

        if (wallet.isFrozen()) {
            throw new PaymentProcessingException("Wallet is frozen: " + wallet.getFreezeReason());
        }

        try {
            String orderId = "topup_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", request.getAmount().multiply(BigDecimal.valueOf(100)).intValue());
            orderRequest.put("currency", razorpayConfig.getCurrency());
            orderRequest.put("receipt", orderId);

            Order razorpayOrder = razorpayClient.orders.create(orderRequest);

            Payment payment = new Payment();
            payment.setUserId(request.getUserId());
            payment.setOrderId(orderId);
            payment.setRazorpayOrderId(razorpayOrder.get("id"));
            payment.setAmount(request.getAmount());
            payment.setPaymentMethod(request.getPaymentMethod());
            payment.setDescription("Wallet topup");
            payment.setStatus(PaymentStatus.INITIATED);
            payment.setWalletProvider("ENJOY_WALLET");

            if (request.getUpiVpa() != null) {
                payment.setUpiVpa(request.getUpiVpa());
            }

            payment = paymentRepository.save(payment);

            log.info("Wallet topup initiated with order ID: {}", orderId);
            return PaymentResponse.fromEntity(payment);

        } catch (RazorpayException e) {
            log.error("Razorpay error while initiating topup", e);
            throw new PaymentProcessingException("Failed to initiate topup: " + e.getMessage(), e);
        }
    }

    @Transactional
    public WalletResponse completeTopup(PaymentVerifyRequest request) {
        log.info("Completing wallet topup for order: {}", request.getOrderId());

        Payment payment = paymentRepository.findByOrderId(request.getOrderId())
                .orElseThrow(() -> new PaymentNotFoundException("Payment not found for order: " + request.getOrderId()));

        if (payment.getStatus() == PaymentStatus.COMPLETED) {
            throw new PaymentProcessingException("Topup already completed");
        }

        // Verify payment first
        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setRazorpaySignature(request.getRazorpaySignature());
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);

        // Credit wallet
        Wallet wallet = walletRepository.findByUserIdWithLock(payment.getUserId())
                .orElseThrow(() -> new PaymentProcessingException("Wallet not found"));

        BigDecimal balanceBefore = wallet.getBalance();
        wallet.credit(payment.getAmount());
        wallet = walletRepository.save(wallet);

        // Record transaction
        Transaction transaction = new Transaction();
        transaction.setTransactionId("txn_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        transaction.setUserId(payment.getUserId());
        transaction.setWalletId(wallet.getId());
        transaction.setPaymentId(payment.getId());
        transaction.setType(TransactionType.WALLET_TOPUP);
        transaction.setStatus(TransactionStatus.COMPLETED);
        transaction.setAmount(payment.getAmount());
        transaction.setBalanceBefore(balanceBefore);
        transaction.setBalanceAfter(wallet.getBalance());
        transaction.setDescription("Wallet topup via " + payment.getPaymentMethod());
        transaction.setReferenceId(request.getRazorpayPaymentId());
        transaction.setCompletedAt(LocalDateTime.now());
        transactionRepository.save(transaction);

        // Publish events
        kafkaTemplate.send(KafkaConfig.PAYMENT_COMPLETED_TOPIC, PaymentResponse.fromEntity(payment));
        kafkaTemplate.send(KafkaConfig.WALLET_UPDATED_TOPIC, WalletResponse.fromEntity(wallet));

        log.info("Wallet topup completed. New balance: {}", wallet.getBalance());
        return WalletResponse.fromEntity(wallet);
    }

    public List<TransactionResponse> getWalletTransactions(Long userId) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new PaymentNotFoundException("Wallet not found for user: " + userId));

        return transactionRepository.findByWalletIdOrderByCreatedAtDesc(wallet.getId())
                .stream()
                .map(TransactionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> getUserTransactions(Long userId) {
        return transactionRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(TransactionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public WalletResponse addPromotionalCredit(Long userId, BigDecimal amount, String description) {
        Wallet wallet = walletRepository.findByUserIdWithLock(userId)
                .orElseGet(() -> {
                    Wallet newWallet = new Wallet();
                    newWallet.setUserId(userId);
                    return walletRepository.save(newWallet);
                });

        BigDecimal balanceBefore = wallet.getBalance();
        wallet.credit(amount);
        wallet = walletRepository.save(wallet);

        // Record transaction
        Transaction transaction = new Transaction();
        transaction.setTransactionId("txn_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        transaction.setUserId(userId);
        transaction.setWalletId(wallet.getId());
        transaction.setType(TransactionType.PROMOTIONAL_CREDIT);
        transaction.setStatus(TransactionStatus.COMPLETED);
        transaction.setAmount(amount);
        transaction.setBalanceBefore(balanceBefore);
        transaction.setBalanceAfter(wallet.getBalance());
        transaction.setDescription(description);
        transaction.setCompletedAt(LocalDateTime.now());
        transactionRepository.save(transaction);

        kafkaTemplate.send(KafkaConfig.WALLET_UPDATED_TOPIC, WalletResponse.fromEntity(wallet));

        return WalletResponse.fromEntity(wallet);
    }

    @Transactional
    public WalletResponse freezeWallet(Long userId, String reason) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new PaymentNotFoundException("Wallet not found for user: " + userId));

        wallet.setFrozen(true);
        wallet.setFreezeReason(reason);
        wallet = walletRepository.save(wallet);

        return WalletResponse.fromEntity(wallet);
    }

    @Transactional
    public WalletResponse unfreezeWallet(Long userId) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new PaymentNotFoundException("Wallet not found for user: " + userId));

        wallet.setFrozen(false);
        wallet.setFreezeReason(null);
        wallet = walletRepository.save(wallet);

        return WalletResponse.fromEntity(wallet);
    }
}
