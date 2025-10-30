import { UserRepository } from "../../interfaces/repositories/user-repository";
import { BadRequestError } from "../../../utils/Errors";
import { NotFoundError } from "../../../utils/Errors";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { UpdatePasswordUseCase } from "../../interfaces/use-cases/user/update-password-use-case";
import { UpdatePasswordRequest } from "../../models/user";
import * as bcrypt from 'bcrypt';
import { NotificationService } from "../../services/Notification/notification-service";

export class UpdatePassword implements UpdatePasswordUseCase {
    userRepository: UserRepository;
    notificationRepository: NotificationService;

    constructor(userRepository: UserRepository, notificationRepository: NotificationService) {
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    async execute(updatePasswordRequest: UpdatePasswordRequest): Promise<boolean> {
        // Basic validation
        if (!updatePasswordRequest.userId || updatePasswordRequest.userId <= 0 || !Number.isInteger(updatePasswordRequest.userId)) {
            throw new BadRequestError(
                ErrorCodes.E12,
                ErrorMessages.E12,
                true,
                ErrorTypes.DATA
            );
        }

        // Check if user exists
        const existingUser = await this.userRepository.findUserById(updatePasswordRequest.userId);
        if (!existingUser) {
            throw new NotFoundError(
                ErrorCodes.E11,
                `User with ID ${updatePasswordRequest.userId} not found`,
                true,
                ErrorTypes.DATA
            );
        }

        // Verify the current/old password matches the stored hashed password
        const isCurrentPasswordValid = await bcrypt.compare(
            updatePasswordRequest.currentPassword, 
            existingUser.password
        );

        if (!isCurrentPasswordValid) {
            throw new BadRequestError(
                ErrorCodes.E20,
                "Current password is incorrect",
                true,
                ErrorTypes.DATA
            );
        }

        // Validate new password and confirmation match
        if (updatePasswordRequest.newPassword !== updatePasswordRequest.confirmPassword) {
            throw new BadRequestError(
                ErrorCodes.E21,
                "New password and confirmation do not match",
                true,
                ErrorTypes.DATA
            );
        }

        // Update the password
        const updateResult = await this.userRepository.updatePassword(
            updatePasswordRequest.userId, 
            updatePasswordRequest.newPassword
        );

        if (updateResult) {
            await this.notificationRepository.createNotificationsForRole(1, `User with ID ${existingUser.id} has updated their password.`);
        }

        return updateResult;
    }
}