package com.vms.notification.service;

import com.vms.notification.entity.Notification;
import java.util.List;

public interface NotificationService {
    List<Notification> getNotificationsForUser(String username);
    long getUnreadCount(String username);
    void markAsRead(Long id);
    void markAllAsRead(String username);
    void createNotification(String username, String title, String message);
}
