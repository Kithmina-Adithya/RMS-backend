import express, { Request, Response } from 'express';
import { NotificationService } from '../../domain/services/Notification/notification-service';
import { NotificationRepositoryImpl } from '../../data/data-sources/postgresql/notification-data-source';
import { NotificationEntity } from '../../infrastructure/entities/notification-entity';
import { AppDataSource } from '../../infrastructure/connection/datasource';
import { UserEntity } from '../../infrastructure/entities/user-entity';

export default function NotificationRouter() {
    const notificationRouter = express.Router();

    const notificationRepository = AppDataSource.getRepository(NotificationEntity);
    const userRepository = AppDataSource.getRepository(UserEntity);
    const notificationRepositoryImpl = new NotificationRepositoryImpl(notificationRepository, userRepository);
    const notificationService = new NotificationService(notificationRepositoryImpl);

    notificationRouter.get('/:userId', async (req: Request, res: Response) => {
        try {
            const userId = parseInt(req.params.userId, 10);
            const notifications = await notificationService.getUserNotifications(userId);       
            res.status(200).json({
                message: 'Notifications fetched successfully',
                success: true,
                data: notifications
            });
        } catch (error) {
            console.error('Error fetching notifications:', error);
            res.status(500).json({
                message: 'Failed to fetch notifications',
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred while fetching notifications.'
            });
        }
    });

    // mark as read
    notificationRouter.put('/mark-as-read/:notificationId', async (req: Request, res: Response) => {
        try {
            const notificationId = parseInt(req.params.notificationId, 10);
            const result = await notificationService.markAsRead(notificationId);
            res.status(200).json({
                message: 'Notification marked as read successfully',
                success: true,
                data: result
            });
        } catch (error) {
            console.error('Error marking notification as read:', error);
            res.status(500).json({
                message: 'Failed to mark notification as read',
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred while marking notification as read.'
            });
        }
    });

    // mark all as read
    notificationRouter.put('/mark-all-as-read/:userId', async (req: Request, res: Response) => {
        try {
            const userId = parseInt(req.params.userId, 10); 
            const result = await notificationService.markAllAsRead(userId);
            res.status(200).json({
                message: 'All notifications marked as read successfully',
                success: true,
                data: result
            });
        }
        catch (error) {
            console.error('Error marking all notifications as read:', error);
            res.status(500).json({
                message: 'Failed to mark all notifications as read',
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred while marking all notifications as read.'
            });
        }
    });

    // delete notification
    notificationRouter.delete('/:notificationId/user/:userId', async (req: Request, res: Response) => {
        try {
            const notificationId = parseInt(req.params.notificationId, 10);
            const userId = parseInt(req.params.userId, 10);
            const result = await notificationService.deleteNotification(notificationId, userId);
            res.status(200).json({
                message: 'Notification deleted successfully',
                success: true,
                data: result
            });
        } catch (error) {
            console.error('Error deleting notification:', error);
            res.status(500).json({
                message: 'Failed to delete notification',
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred while deleting notification.'
            });
        }   
    });

    // delete all notifications for a user
    notificationRouter.delete('/user/:userId', async (req: Request, res: Response) => {
        try {   
            const userId = parseInt(req.params.userId, 10);
            const result = await notificationService.deleteAllNotifications(userId);
            res.status(200).json({
                message: 'All notifications deleted successfully',
                success: true,
                data: result
            });
        }
        catch (error) {
            console.error('Error deleting all notifications:', error);
            res.status(500).json({
                message: 'Failed to delete all notifications',
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred while deleting all notifications.'
            });
        }
    });

    return notificationRouter;
}