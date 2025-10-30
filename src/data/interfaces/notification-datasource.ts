import { CreateNotificationData, NotificationDetails,  } from "../../domain/models/notifications";

export interface NotificationDataSource {
    createNotifications(notificationData: CreateNotificationData) : Promise<NotificationDetails | null>;
    createBulkNotifications(notificationDataArray: CreateNotificationData[]) : Promise<NotificationDetails[]>;
    createNotificationsByRole(roleId: number, message: string): Promise<NotificationDetails[]>;
    createNotificationsByRoleAndJobProfile(roleId: number, jobProfileId: number, message: string): Promise<NotificationDetails[]>;
    getNotificationsByUserId(userId: number) : Promise<NotificationDetails[]>;
    markNotificationAsRead(notificationId: number) : Promise<boolean>;
    markAllNotificationsAsRead(userId: number) : Promise<number>;
    deleteNotification(notificationId: number, userId: number) : Promise<boolean>;
    deleteAllNotificationsForUser(userId: number) : Promise<number>;
}