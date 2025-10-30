import { User, CreateUserRequest } from '../../models/user';
import { UserRepository } from '../../interfaces/repositories/user-repository';
import { CreateUserUseCase } from '../../interfaces/use-cases/user/create-user-use-case'; 
import { ActivityLogService} from '../../services/Activity_Logs/activity-log-service';
import { ACTIVITY_LOG_ACTIONS } from '../../constants/activity-log-actions';
import { UserEmailService } from '../../services/Email/email-service';
import { ErrorCodes } from '../../../config/error.codes';
import { BadRequestError } from '../../../utils/Errors';
import { ErrorTypes } from '../../../config/error.types';
import { ErrorMessages } from '../../../config/error.messages';
import { NotificationService } from '../../services/Notification/notification-service';

export class CreateUser implements CreateUserUseCase {
    userRepository: UserRepository;
    activityLogService: ActivityLogService;
    emailService: UserEmailService;
    notificationsService: NotificationService;

    constructor(userRepository: UserRepository, activityLogService: ActivityLogService, emailService: UserEmailService, notificationsService: NotificationService) {
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.emailService = emailService;
        this.notificationsService = notificationsService;
    }

    async execute(userData: CreateUserRequest): Promise<User> {
    // Basic validation
    if (!userData.id || !userData.email || !userData.name || !userData.password || !userData.job_profile_id) {
      throw new BadRequestError(
                    ErrorCodes.E13,
                    ErrorMessages.E13,
                    true,
                    ErrorTypes.DATA
                );
    }

    // Validate ID format (should be a number like 300006)
    if (userData.id <= 0 || !Number.isInteger(userData.id)) {
      throw new BadRequestError(
                    ErrorCodes.E12,
                    ErrorMessages.E12,
                    true,
                    ErrorTypes.DATA
                );
    }

    // Check if ID already exists
    const existingUser = await this.userRepository.existsById(userData.id);
    if (existingUser) {
      throw new BadRequestError(
                    ErrorCodes.E2,
                    `User with ID ${userData.id} already exists`,
                    true,
                    ErrorTypes.DATA
                );
    }

    // Check if email already exists
    const existingEmail = await this.userRepository.existsByEmail(userData.email);
    if (existingEmail) {
      throw new BadRequestError(
                    ErrorCodes.E1,
                    `User with email ${userData.email} already exists`,
                    true,
                    ErrorTypes.DATA
                );
    }

    // Email format validation
    // check the email is matching the @orelit.com domain
    // const emailDomain = userData.email.split("@")[1];
    // if (emailDomain !== "orelit.com") {
    //   throw new BadRequestError(
            //         ErrorCodes.E2,
            //         "Email must be from the @orelit.com domain",
            //         true,
            //         ErrorTypes.DATA
            //     );
    // }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      throw new BadRequestError(
                    ErrorCodes.E1,
                    "Invalid email format",
                    true,
                    ErrorTypes.DATA
                );
    }
    
    await this.activityLogService.logUserAction(userData.performedByUserId, userData.id, ACTIVITY_LOG_ACTIONS.USER_CREATED);

    const createdUser = await this.userRepository.create(userData);

    // Send welcome email after successful user creation
    try {
        const emailSent = await this.emailService.sendWelcomeEmail(
            userData.email,
            userData.name,
            userData.password
        );

        // Send notifications
        await this.notificationsService.createNotificationsForRole(1, `A new user ${userData.name} has been created.`);
        await this.notificationsService.createNotificationsForRole(2, `A new user ${userData.name} has been created.`);
        
        if (!emailSent) {
            console.warn(`Failed to send welcome email to ${userData.email}`);
        } else {
            console.log(`Welcome email sent successfully to ${userData.email}`);
        }
    } catch (emailError) {
        console.error('Error sending welcome email:', emailError);
    }

    return createdUser;
  }
}