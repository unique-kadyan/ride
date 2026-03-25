package com.ride.enjoy.notification.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.util.concurrent.CompletableFuture;

/**
 * Email Service with support for both simple and HTML emails.
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Value("${spring.mail.host:}")
    private String mailHost;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public CompletableFuture<Boolean> sendSimpleEmail(String to, String subject, String body) {
        if (!isConfigured()) {
            log.warn("Email service not configured, skipping email to {}", to);
            return CompletableFuture.completedFuture(false);
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);

            mailSender.send(message);
            log.info("Email sent successfully to {}", to);
            return CompletableFuture.completedFuture(true);

        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
            return CompletableFuture.completedFuture(false);
        }
    }

    @Async
    public CompletableFuture<Boolean> sendHtmlEmail(String to, String subject, String htmlBody) {
        if (!isConfigured()) {
            log.warn("Email service not configured, skipping email to {}", to);
            return CompletableFuture.completedFuture(false);
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);

            mailSender.send(message);
            log.info("HTML email sent successfully to {}", to);
            return CompletableFuture.completedFuture(true);

        } catch (MessagingException e) {
            log.error("Failed to send HTML email to {}: {}", to, e.getMessage());
            return CompletableFuture.completedFuture(false);
        }
    }

    @Async
    public CompletableFuture<Boolean> sendRideReceiptEmail(String to, String userName, Long rideId,
                                                           String fare, String pickup, String drop) {
        String subject = "Enjoy Ride Receipt - Ride #" + rideId;
        String htmlBody = buildRideReceiptHtml(userName, rideId, fare, pickup, drop);
        return sendHtmlEmail(to, subject, htmlBody);
    }

    private String buildRideReceiptHtml(String userName, Long rideId, String fare, String pickup, String drop) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #4A90D9; color: white; padding: 20px; text-align: center; }
                    .content { padding: 20px; background: #f9f9f9; }
                    .details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
                    .total { font-size: 24px; font-weight: bold; color: #4A90D9; }
                    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Enjoy Ride</h1>
                        <p>Your Ride Receipt</p>
                    </div>
                    <div class="content">
                        <p>Hi %s,</p>
                        <p>Thank you for riding with Enjoy Ride! Here are your trip details:</p>
                        <div class="details">
                            <p><strong>Ride ID:</strong> #%d</p>
                            <p><strong>Pickup:</strong> %s</p>
                            <p><strong>Drop:</strong> %s</p>
                            <hr>
                            <p class="total">Total Fare: Rs.%s</p>
                        </div>
                        <p>We hope you had a pleasant journey!</p>
                    </div>
                    <div class="footer">
                        <p>Enjoy Ride - Your Trusted Ride Partner</p>
                        <p>Questions? Contact us at support@enjoyride.com</p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(userName, rideId, pickup, drop, fare);
    }

    private boolean isConfigured() {
        return mailHost != null && !mailHost.isEmpty() && fromEmail != null && !fromEmail.isEmpty();
    }
}
