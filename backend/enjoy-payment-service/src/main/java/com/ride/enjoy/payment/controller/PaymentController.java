package com.ride.enjoy.payment.controller;

import com.ride.enjoy.payment.dto.*;
import com.ride.enjoy.payment.service.PaymentService;
import com.ride.enjoy.payment.service.WalletService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final WalletService walletService;

    public PaymentController(PaymentService paymentService, WalletService walletService) {
        this.paymentService = paymentService;
        this.walletService = walletService;
    }

    // Payment Endpoints

    @PostMapping("/initiate")
    public ResponseEntity<PaymentResponse> initiatePayment(@Valid @RequestBody PaymentInitiateRequest request) {
        return ResponseEntity.ok(paymentService.initiatePayment(request));
    }

    @PostMapping("/verify")
    public ResponseEntity<PaymentResponse> verifyPayment(@Valid @RequestBody PaymentVerifyRequest request) {
        return ResponseEntity.ok(paymentService.verifyPayment(request));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PaymentResponse>> getUserPaymentHistory(@PathVariable Long userId) {
        return ResponseEntity.ok(paymentService.getUserPaymentHistory(userId));
    }

    @PostMapping("/refund")
    public ResponseEntity<PaymentResponse> processRefund(@Valid @RequestBody RefundRequest request) {
        return ResponseEntity.ok(paymentService.processRefund(request));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<PaymentResponse> getPaymentByOrderId(@PathVariable String orderId) {
        return ResponseEntity.ok(paymentService.getPaymentByOrderId(orderId));
    }

    @PostMapping("/cash/confirm/{orderId}")
    public ResponseEntity<Void> confirmCashPayment(@PathVariable String orderId) {
        paymentService.confirmCashPayment(orderId);
        return ResponseEntity.ok().build();
    }

    // Wallet Endpoints

    @GetMapping("/wallet/{userId}")
    public ResponseEntity<WalletResponse> getWallet(@PathVariable Long userId) {
        return ResponseEntity.ok(walletService.getOrCreateWallet(userId));
    }

    @PostMapping("/wallet/topup")
    public ResponseEntity<PaymentResponse> initiateWalletTopup(@Valid @RequestBody WalletTopupRequest request) {
        return ResponseEntity.ok(walletService.initiateTopup(request));
    }

    @PostMapping("/wallet/topup/complete")
    public ResponseEntity<WalletResponse> completeWalletTopup(@Valid @RequestBody PaymentVerifyRequest request) {
        return ResponseEntity.ok(walletService.completeTopup(request));
    }

    @GetMapping("/wallet/{userId}/transactions")
    public ResponseEntity<List<TransactionResponse>> getWalletTransactions(@PathVariable Long userId) {
        return ResponseEntity.ok(walletService.getWalletTransactions(userId));
    }

    @GetMapping("/transactions/user/{userId}")
    public ResponseEntity<List<TransactionResponse>> getUserTransactions(@PathVariable Long userId) {
        return ResponseEntity.ok(walletService.getUserTransactions(userId));
    }

    @PostMapping("/wallet/{userId}/credit")
    public ResponseEntity<WalletResponse> addPromotionalCredit(
            @PathVariable Long userId,
            @RequestParam BigDecimal amount,
            @RequestParam String description) {
        return ResponseEntity.ok(walletService.addPromotionalCredit(userId, amount, description));
    }

    @PostMapping("/wallet/{userId}/freeze")
    public ResponseEntity<WalletResponse> freezeWallet(
            @PathVariable Long userId,
            @RequestParam String reason) {
        return ResponseEntity.ok(walletService.freezeWallet(userId, reason));
    }

    @PostMapping("/wallet/{userId}/unfreeze")
    public ResponseEntity<WalletResponse> unfreezeWallet(@PathVariable Long userId) {
        return ResponseEntity.ok(walletService.unfreezeWallet(userId));
    }
}
