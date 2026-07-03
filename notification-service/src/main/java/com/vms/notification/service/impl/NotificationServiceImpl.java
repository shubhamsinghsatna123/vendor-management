package com.vms.notification.service.impl;

import com.vms.notification.entity.Notification;
import com.vms.notification.exception.ResourceNotFoundException;
import com.vms.notification.repository.NotificationRepository;
import com.vms.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;

    @Override
    public List<Notification> getNotificationsForUser(String username) {
        return notificationRepository.findByUsernameOrderByCreatedAtDesc(username);
    }

    @Override
    public long getUnreadCount(String username) {
        return notificationRepository.countByUsernameAndIsReadFalse(username);
    }

    @Override
    @Transactional
    public void markAsRead(Long id) {
        Notification notif = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification record not found with ID: " + id));
        notif.setRead(true);
        notificationRepository.save(notif);
    }

    @Override
    @Transactional
    public void markAllAsRead(String username) {
        List<Notification> unread = notificationRepository.findByUsernameOrderByCreatedAtDesc(username);
        for (Notification n : unread) {
            if (!n.isRead()) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        }
    }

    @Override
    @Transactional
    public void createNotification(String username, String title, String message) {
        Notification notif = Notification.builder()
                .username(username)
                .title(title)
                .message(message)
                .isRead(false)
                .build();
        notificationRepository.save(notif);
    }
}
