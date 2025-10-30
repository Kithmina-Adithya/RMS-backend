import { Repository } from "typeorm";
import { NotificationDataSource } from "../../interfaces/notification-datasource";
import { NotificationEntity } from "../../../infrastructure/entities/notification-entity";
import { CreateNotificationData, NotificationDetails } from "../../../domain/models/notifications";
import { UserEntity } from "../../../infrastructure/entities/user-entity";

export class NotificationRepositoryImpl implements NotificationDataSource {
    private notificationRepository: Repository<NotificationEntity>;
    private userRepository: Repository<UserEntity>;

    constructor(notificationRepository: Repository<NotificationEntity>, userRepository: Repository<UserEntity>) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    async createNotifications(notificationData: CreateNotificationData): Promise<NotificationDetails | null> {
        const notifications = this.notificationRepository.create({
            user_id: notificationData.userId,
            message: notificationData.message,
            is_read: false,
        });

        const savedNotification = await this.notificationRepository.save(notifications);

        const notificationDetails = await this.notificationRepository.findOne({
            where: { id: savedNotification.id },
        });

        const user = await this.userRepository.findOne({
            where: { id: notificationDetails?.user_id },
        });

        return {
            id: notificationDetails!.id,
            userId: notificationDetails!.user_id,
            username: user?.name,
            message: notificationDetails!.message,
            isRead: notificationDetails!.is_read,
            createdAt: notificationDetails!.createdAt,
            updatedAt: notificationDetails!.updatedAt,
        };
    }

    // Create Bulk notifications for multiple users
    async createBulkNotifications(notificationDataArray: CreateNotificationData[]): Promise<NotificationDetails[]> {
        const notifications = notificationDataArray.map(data => this.notificationRepository.create({
            user_id: data.userId,
            message: data.message,
            is_read: false,
        }));

        const savedNotifications = await this.notificationRepository.save(notifications);

        const notificationDetailsArray: NotificationDetails[] = await Promise.all(savedNotifications.map(async (notification) => {
            const user = await this.userRepository.findOne({
                where: { id: notification.user_id },
            });

            return {
                id: notification.id,
                userId: notification.user_id,
                username: user?.name,
                message: notification.message,
                isRead: notification.is_read,
                createdAt: notification.createdAt,
                updatedAt: notification.updatedAt,
            };
        }));

        return notificationDetailsArray;
    }

    // Create notifications for all users with a specific role
    async createNotificationsByRole(roleId: number, message: string): Promise<NotificationDetails[]> {
        // Get all users with the specified role who are active
        const users = await this.userRepository.find({
            where: { role_id: roleId, is_active: true },
        });

        if (users.length === 0) {
            return [];
        }

        // Create notification data for each user
        const notificationDataArray: CreateNotificationData[] = users.map(user => ({
            userId: user.id,
            message: message,
            isRead: false,
        }));

        // Use the existing bulk create method
        return await this.createBulkNotifications(notificationDataArray);
    }

    // Create notifications by role and job profile
    async createNotificationsByRoleAndJobProfile(roleId: number, job_profile_id: number, message: string): Promise<NotificationDetails[]> {
        // Get all users with the specified role and job profile who are active
        const users = await this.userRepository.find({
            where: { role_id: roleId, job_profile_id: job_profile_id, is_active: true },
            relations: ["jobProfile"],
        });
        if (users.length === 0) {
            return [];
        }

        // Create notification data for each user
        const notificationDataArray: CreateNotificationData[] = users.map(user => ({
            userId: user.id,
            message: message,
            isRead: false,
        }));
        // Use the existing bulk create method
        return await this.createBulkNotifications(notificationDataArray);
    }

    // Get notifications by user ID
    async getNotificationsByUserId(userId: number): Promise<NotificationDetails[]> {
        const notifications = await this.notificationRepository.find({
            where: { user_id: userId },
        });
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        return notifications.map(notification => ({
            id: notification.id,
            userId: notification.user_id,
            username: user?.name,
            message: notification.message,
            isRead: notification.is_read,
            createdAt: notification.createdAt,
            updatedAt: notification.updatedAt,
        }));
    }

    // mark notification as read
    async markNotificationAsRead(notificationId: number): Promise<boolean> {
        const notification = await this.notificationRepository.findOne({
            where: { id: notificationId },
        });
        if (!notification) {
            return false;
        }

        notification.is_read = true;
        await this.notificationRepository.save(notification);
        return true;
    }

    // Mark all notifications as read for a user
    async markAllNotificationsAsRead(userId: number): Promise<number> {
        const notifications = await this.notificationRepository.find({
            where: { user_id: userId, is_read: false },
        });
        for (const notification of notifications) {
            notification.is_read = true;
            await this.notificationRepository.save(notification);
        }
        return notifications.length;
    }

    // Delete notification by ID and user ID
    async deleteNotification(notificationId: number, userId: number): Promise<boolean> {
        const notification = await this.notificationRepository.findOne({
            where: { id: notificationId, user_id: userId },
        });
        if (!notification) {
            return false;
        }
        await this.notificationRepository.remove(notification);
        return true;
    }

    // Delete all notifications for a user
    async deleteAllNotificationsForUser(userId: number): Promise<number> {
        const notifications = await this.notificationRepository.find({
            where: { user_id: userId },
        });
        const count = notifications.length;
        for (const notification of notifications) {
            await this.notificationRepository.remove(notification);
        }
        return count;
    }
}