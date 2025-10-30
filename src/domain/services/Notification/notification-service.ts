import { NotificationDataSource } from "../../../data/interfaces/notification-datasource";
import { CreateNotificationData } from "../../models/notifications";

export class NotificationService {
    private notificationDataSource: NotificationDataSource;

    constructor(notificationDataSource: NotificationDataSource) {
        this.notificationDataSource = notificationDataSource;
    }
    
    // Create a new notification
    async createNotification(notificationData: CreateNotificationData): Promise<void> {
        try {
            await this.notificationDataSource.createNotifications(notificationData);
        } catch (error) {
            console.error("Error creating notification:", error);
        }
    }

    // Create bulk notifications
    async createBulkNotifications(notificationDataArray: CreateNotificationData[]): Promise<void> {
        try {
            await this.notificationDataSource.createBulkNotifications(notificationDataArray);
        } catch (error) {
            console.error("Error creating bulk notifications:", error);
        }
    }

    // Create notifications for a specific user role
    async createNotificationsForRole(roleId: number, message: string): Promise<void> {
        try {
            await this.notificationDataSource.createNotificationsByRole(roleId, message);
        } catch (error) {
            console.error("Error creating notifications for role:", error);
        }
    }

    // Create notifications for a specific user role and job profile
    async createNotificationsForRoleAndJobProfile(roleId: number, jobProfileId: number, message: string): Promise<void> {
        try {
            await this.notificationDataSource.createNotificationsByRoleAndJobProfile(roleId, jobProfileId, message);
        } catch (error) {
            console.error("Error creating notifications for role and job profile:", error);
        }
    }

    // Get notifications for a user
    async getUserNotifications(userId: number) {
        return this.notificationDataSource.getNotificationsByUserId(userId);
    }

    // Mark a notification as read
    async markAsRead(notificationId: number): Promise<boolean> {
        return this.notificationDataSource.markNotificationAsRead(notificationId);
    }

    // Mark all notifications for a user as read
    async markAllAsRead(userId: number): Promise<number> {
        return this.notificationDataSource.markAllNotificationsAsRead(userId);
    }

    // Delete a notification
    async deleteNotification(notificationId: number, userId: number): Promise<boolean> {
        return this.notificationDataSource.deleteNotification(notificationId, userId);
    }

    // Delete all notifications for a user
    async deleteAllNotifications(userId: number): Promise<number> {
        return this.notificationDataSource.deleteAllNotificationsForUser(userId);
    }
}