import { UserRepository } from "../../interfaces/repositories/user-repository";
import { UpdateUserRequest, User } from "../../models/user";
import { ActivityLogService } from "../../services/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { UpdateUserUseCase } from "../../interfaces/use-cases/user/update-user-use-case";
import { EmailService } from "../../services/email-service";

export class UpdateUser implements UpdateUserUseCase {
    userRepository: UserRepository;
    activityLogService: ActivityLogService;
    emailService: EmailService;

    constructor(
        userRepository: UserRepository,
        activityLogService: ActivityLogService,
        emailService: EmailService
    ) {
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.emailService = emailService;
    }

    async execute(userData: UpdateUserRequest): Promise<User> {
        // Basic validation
        if (!userData.id) {
            throw new Error("User ID is required");
        }

        // Validate ID format
        if (userData.id <= 0 || !Number.isInteger(userData.id)) {
            throw new Error("ID must be a positive integer");
        }

        // Check if user exists
        const existingUser = await this.userRepository.findById(userData.id);
        if (!existingUser) {
            throw new Error(`User with ID ${userData.id} not found`);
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
            }
        } catch (emailError) {
            console.error('Error sending user updated email:', emailError);
        }

        return updatedUser;
    }
}