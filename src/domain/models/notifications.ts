export interface CreateNotificationData {
    userId: number;
    message: string;
    isRead: boolean;
}

export interface NotificationDetails {
    id: number;
    userId: number;
    username?: string;
    message: string;
    isRead: boolean;
    createdAt: Date;
    updatedAt: Date;
}

