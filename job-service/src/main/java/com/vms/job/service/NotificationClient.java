package com.vms.job.service;

public interface NotificationClient {
    void createNotification(String username, String title, String message);
}
