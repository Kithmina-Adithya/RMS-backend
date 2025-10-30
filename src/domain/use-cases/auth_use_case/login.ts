import { LoginUseCase } from '../../interfaces/use-cases/auth/login-use-case';
import { AuthRepository } from '../../interfaces/repositories/auth-repository';
import { LoginRequest, LoginResponse, TokenPayload } from '../../models/auth';
import jwt, { SignOptions } from 'jsonwebtoken';
import { ActivityLogRepository } from '../../interfaces/repositories/activity-log-repository';
import { ActivityLogService } from '../../services/Activity_Logs/activity-log-service';
import { ACTIVITY_LOG_ACTIONS } from '../../constants/activity-log-actions';
import { Feature } from '../../models/feature';
import { FeatureRepository } from '../../interfaces/repositories/feature-repository';
import { JobProfileDataSource } from '../../interfaces/repositories/job-profile-repository';
import { features } from 'process';

export class Login implements LoginUseCase {
  constructor(
    private authRepository: AuthRepository,
    private jwtSecret: string,
    private jwtExpiresIn: string = '24h',
    private activityLogService: ActivityLogService,
    private featureRepository: FeatureRepository
  ) {}

  async execute(loginData: LoginRequest): Promise<LoginResponse> {
    const { email, password } = loginData;

    // Find user by email
    const user = await this.authRepository.findUserByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check if user is active
    if (!user.is_active) {
      throw new Error('Account is deactivated');
    }

    // Validate password
    const isPasswordValid = await this.authRepository.validatePassword(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Get features for the user's role
    let feature_ids: string[] = [];
    if (user.role_id) {
      const features = await this.featureRepository.getFeaturesByUserId(user.id);
      feature_ids = features.map(feature => feature.feature_id);
    }

    // Create JWT token
    const tokenPayload: TokenPayload = {
      userId: user.id!,
      email: user.email,
      roleId: user.role_id,
      job_profile_id: user.job_profile_id,
      features: feature_ids,
      isSelector: user.isSelector || false,
      isInterviewer: user.isInterviewer || false
    };

    const signOptions = {
      expiresIn: this.jwtExpiresIn
    } as SignOptions;

   const token = jwt.sign(tokenPayload, this.jwtSecret as jwt.Secret, signOptions);

    // log the activity - Add debugging
    console.log('Logging activity for user ID:', user.id, 'Type:', typeof user.id);
    if (!user.id) {
      console.error('User ID is null or undefined!');
    }
    
    try {
      await this.activityLogService.logActivity(user.id, ACTIVITY_LOG_ACTIONS.LOGIN);
    } catch (error) {
      console.error('Failed to log activity:', error);
      // Don't throw here to prevent login failure due to activity log issues
      await this.activityLogService.logActivity(user.id!, ACTIVITY_LOG_ACTIONS.LOGIN_FAILED);
    }

    // Return response without password
    return {
      user: {
        id: user.id!,
        name: user.name,
        email: user.email,
        profile_picture_url: user.profile_picture_url,
        role_id: user.role_id,
        department_id: user.department_id,
        department_name: user.department_name,
        is_active: user.is_active,
        job_profile_id: user.job_profile_id,
        feature_ids: feature_ids,
        isSelector: user.isSelector || false,
        isInterviewer: user.isInterviewer || false
      },
      token,
      expiresIn: this.jwtExpiresIn
    };
  }
}