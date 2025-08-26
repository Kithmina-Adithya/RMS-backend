import { UserRepository } from "../../interfaces/repositories/user-repository";
import { UpdateUserRequest, User } from "../../models/user";
import { ActivityLogService } from "../../services/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { UpdateUserUseCase } from "../../interfaces/use-cases/user/update-user-use-case";

export class UpdateUser implements UpdateUserUseCase {
    userRepository: UserRepository;
    activityLogService: ActivityLogService;

    constructor(
        userRepository: UserRepository,
        activityLogService: ActivityLogService
    ) {
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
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

        // Email format validation if email is being updated
        if (userData.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(userData.email)) {
                throw new Error("Invalid email format");
            }
        }

        await this.activityLogService.logUserAction(userData.performedByUserId, userData.id, ACTIVITY_LOG_ACTIONS.USER_UPDATED);

        return await this.userRepository.update(userData.id, userData) as User;
    }
}