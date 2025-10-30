import { LogoutUseCase } from "../../interfaces/use-cases/auth/logout-use-case";
import { ActivityLogRepository } from "../../interfaces/repositories/activity-log-repository";
import { ActivityLog } from "../../models/activity-log";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";

export class LogoutUseCaseImpl implements LogoutUseCase{
    private activityLogRepository: ActivityLogService;
    private userRepository: UserRepository;

    constructor(activityLogRepository: ActivityLogService, userRepository: UserRepository) {
        this.activityLogRepository = activityLogRepository;
        this.userRepository = userRepository;
    }

    async execute(userId: number): Promise<{ success: boolean; message: string }> {
    try {
      // verify the user existis before logging activity
      const user = await this.userRepository.existsById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Create activity log entry for logout
      await this.activityLogRepository.logActivity(userId, ACTIVITY_LOG_ACTIONS.LOGOUT);

      return {
        success: true,
        message: 'User logged out successfully'
      };
      
    } catch (error) {
      console.error('Logout error:', error);
      await this.activityLogRepository.logActivity(userId, ACTIVITY_LOG_ACTIONS.LOGOUT_FAILED);
      if (error instanceof Error && error.message === 'User not found') {
        throw new Error('Invalid user ID: User does not exist');
      }
      throw new Error('Failed to logout user');
    }
  }
}