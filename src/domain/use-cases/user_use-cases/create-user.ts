import { User, CreateUserRequest } from '../../models/user';
import { UserRepository } from '../../interfaces/repositories/user-repository';
import { CreateUserUseCase } from '../../interfaces/use-cases/user/create-user-use-case'; 
import { ActivityLogService} from '../../services/activity-log-service';
import { ACTIVITY_LOG_ACTIONS } from '../../constants/activity-log-actions';

export class CreateUser implements CreateUserUseCase {
    userRepository: UserRepository;
    activityLogService: ActivityLogService;

    constructor(userRepository: UserRepository, activityLogService: ActivityLogService){
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
    }

    async execute(userData: CreateUserRequest): Promise<User> {
    // Basic validation
    if (!userData.id || !userData.email || !userData.name || !userData.password || !userData.job_profile_id) {
      throw new Error("Missing required fields");
    }

    // Validate ID format (should be a number like 300006)
    if (userData.id <= 0 || !Number.isInteger(userData.id)) {
      throw new Error("ID must be a positive integer");
    }

    // Check if ID already exists
    const existingUser = await this.userRepository.existsById(userData.id);
    if (existingUser) {
      throw new Error(`User with ID ${userData.id} already exists`);
    }

    // Email format validation
    // check the email is matching the @orelit.com domain
    const emailDomain = userData.email.split("@")[1];
    if (emailDomain !== "orelit.com") {
      throw new Error("Email must be from the @orelit.com domain");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      throw new Error("Invalid email format");
    }
    
    await this.activityLogService.logUserAction(userData.performedByUserId, userData.id, ACTIVITY_LOG_ACTIONS.USER_CREATED);

    // EMAIL 

    return await this.userRepository.create(userData);
  }
}