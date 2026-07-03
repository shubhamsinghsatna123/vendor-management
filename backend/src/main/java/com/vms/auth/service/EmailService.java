package com.vms.auth.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendResetPasswordEmail(String toEmail, String username, String token) {
        String resetLink = frontendUrl + "/reset-password?token=" + token;
        
        System.out.println("=================================================");
        System.out.println("PASSWORD RESET LINK FOR " + username + " (" + toEmail + "):");
        System.out.println(resetLink);
        System.out.println("=================================================");

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(toEmail);
            helper.setSubject("VMS - Reset Your Password");
            
            String htmlContent = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;\">"
                    + "<h2 style=\"color: #2c3e50; text-align: center;\">Password Reset Request</h2>"
                    + "<p>Hello <strong>" + username + "</strong>,</p>"
                    + "<p>We received a request to reset your password. Please click the button below to configure a new password:</p>"
                    + "<div style=\"text-align: center; margin: 30px 0;\">"
                    + "  <a href=\"" + resetLink + "\" style=\"background-color: #e74c3c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;\">Reset Password</a>"
                    + "</div>"
                    + "<p style=\"font-size: 13px; color: #7f8c8d;\">If the button above does not work, copy and paste this URL into your browser:</p>"
                    + "<p style=\"word-break: break-all; font-size: 13px; color: #2980b9; background-color: #f8f9fa; padding: 10px; border-radius: 5px; font-family: monospace;\">" + resetLink + "</p>"
                    + "<hr style=\"border: none; border-top: 1px solid #eeeeee; margin: 20px 0;\">"
                    + "<p style=\"font-size: 12px; color: #7f8c8d; text-align: center;\">This link is valid for 1 hour. If you did not initiate this request, please secure your account immediately.</p>"
                    + "</div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("Reset password email successfully sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send reset password email to {}: {}. Note: Check console logs for reset link.", toEmail, e.getMessage());
        }
     }

    public void sendCredentialsEmail(String toEmail, String username, String password, String role) {
        System.out.println("=================================================");
        System.out.println("NEW USER PROVISIONED IN VMS:");
        System.out.println("Role: " + role);
        System.out.println("Email: " + toEmail);
        System.out.println("Username: " + username);
        System.out.println("Generated Temporary Password: " + password);
        System.out.println("=================================================");

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(toEmail);
            helper.setSubject("VMS - Your Account Details");
            
            String htmlContent = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;\">"
                    + "<h2 style=\"color: #2c3e50; text-align: center;\">Welcome to VMS Platform</h2>"
                    + "<p>Hello <strong>" + username + "</strong>,</p>"
                    + "<p>An administrator has provisioned your credentials for the Vendor Management System (VMS) with the role of <strong>" + role + "</strong>.</p>"
                    + "<div style=\"background-color: #f8f9fa; border-left: 4px solid #2980b9; padding: 15px; margin: 20px 0; border-radius: 4px;\">"
                    + "  <strong>Username:</strong> " + username + "<br/>"
                    + "  <strong>Email:</strong> " + toEmail + "<br/>"
                    + "  <strong>Temporary Password:</strong> <code style=\"font-family: monospace; font-size: 15px; background: #e0e0e0; padding: 2px 6px; border-radius: 3px;\">" + password + "</code>"
                    + "</div>"
                    + "<div style=\"text-align: center; margin: 30px 0;\">"
                    + "  <a href=\"" + frontendUrl + "/login\" style=\"background-color: #2980b9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;\">Go to VMS Login</a>"
                    + "</div>"
                    + "<hr style=\"border: none; border-top: 1px solid #eeeeee; margin: 20px 0;\">"
                    + "<p style=\"font-size: 12px; color: #7f8c8d; text-align: center;\">For security reasons, please log in and change your temporary password immediately from your account profile settings.</p>"
                    + "</div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("Credentials email successfully sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send credentials email to {}: {}. Note: Check console logs for temporary password details.", toEmail, e.getMessage());
        }
    }
}
