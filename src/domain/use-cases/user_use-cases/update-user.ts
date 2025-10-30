import { UserRepository } from "../../interfaces/repositories/user-repository";
import { UpdateUserRequest, User } from "../../models/user";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { UpdateUserUseCase } from "../../interfaces/use-cases/user/update-user-use-case";
import { UserEmailService } from "../../services/Email/email-service";
import { ErrorMessages } from "../../../config/error.messages";
import { BadRequestError, NotFoundError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { NotificationService } from "../../services/Notification/notification-service";

export class UpdateUser implements UpdateUserUseCase {
    userRepository: UserRepository;
    activityLogService: ActivityLogService;
    emailService: UserEmailService;
    notificationRepository: NotificationService;

    constructor(
        userRepository: UserRepository,
        activityLogService: ActivityLogService,
        emailService: UserEmailService,
        notificationRepository: NotificationService
    ) {
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.emailService = emailService;
        this.notificationRepository = notificationRepository;
    }

    async execute(userData: UpdateUserRequest): Promise<User> {
        // Basic validation
        if (!userData.id) {
            throw new BadRequestError(
                ErrorCodes.E9,
                ErrorMessages.E9,
                true,
                ErrorTypes.DATA
            );
        }

        // Validate ID format
        if (userData.id <= 0 || !Number.isInteger(userData.id)) {
            throw new BadRequestError(
                ErrorCodes.E12,
                ErrorMessages.E12,
                true,
                ErrorTypes.DATA
            );
        }

        // Check if user exists
        const existingUser = await this.userRepository.findById(userData.id);
        if (!existingUser) {
            throw new NotFoundError(
                ErrorCodes.E11,
                `User with ID ${userData.id} not found`,
                true,
                ErrorTypes.DATA
            );
        }

        await this.activityLogService.logUserAction(userData.performedByUserId, userData.id, ACTIVITY_LOG_ACTIONS.USER_UPDATED);

        const updatedUser = await this.userRepository.update(userData.id, userData) as User;

        // send the email after updating the user
        try {
            const emailSent = await this.emailService.sendUserUpdatedEmail(
                existingUser.email,
                existingUser.name,
                userData
            );

            if (!emailSent) {
                console.warn(`Failed to send user updated email to ${existingUser.email}`);
            } else {
                console.log(`User updated email sent successfully to ${existingUser.email}`);
                await this.notificationRepository.createNotificationsForRole(1, `User with ID ${existingUser.id} has been updated.`);
            }
        } catch (emailError) {
            console.error('Error sending user updated email:', emailError);
        }

        return updatedUser;
    }
}