import { Router, Request, Response } from 'express';
import { LoginUseCase } from '../../domain/interfaces/use-cases/auth/login-use-case';
import { loginSchema } from '../../validations/Auth';
import { LogoutUseCaseImpl } from '../../domain/use-cases/auth_use_case/logout';
import { ActivityLogRepositoryImpl } from '../../domain/repositories/activity-log-repository';
import { ActivityLogDataSourceImpl } from '../../data/data-sources/postgresql/activity-log-data-source';
import { AppDataSource } from '../../infrastructure/connection/datasource';
import { ActivityLogEntity } from '../../infrastructure/entities/activity-log-entity';
import { UserEntity } from '../../infrastructure/entities/user-entity';
import { PostgreSQLUserDataSource } from '../../data/data-sources/postgresql/user-data-source';
import { UserRepositoryImpl } from '../../domain/repositories/user-repository';
import { FeatureResponse } from '../../domain/models/feature';

export default function AuthRouter(loginUseCase: LoginUseCase): Router {
  const router = Router();

  router.post('/login', async (req: Request, res: Response): Promise<void> => {
    try {
      // Validate request body
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message)
        });
        return;
      }

      // Execute login use case
      const result = await loginUseCase.execute(value);

      // Clean up feature objects (is_active, createdAt, updatedAt )
      const features = result.user.role.features;
      const cleanedFeatures: FeatureResponse[] = features.map(({ feature_id, feature_name }) => ({
        feature_id,
        feature_name,
      }));
      result.user.role.features = cleanedFeatures as any;

      // send the response
      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      
      // Handle specific authentication errors
      if (errorMessage.includes('Invalid email or password')) {
        res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
        return;
      }

      if (errorMessage.includes('Account is deactivated')) {
        res.status(403).json({
          success: false,
          message: 'Account is deactivated'
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  });

  router.get('/logout/:userId', async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);

      if (!userId || isNaN(userId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid user ID provided'
        });
      }

      // Initialize dependencies
      const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
      const userRepository = AppDataSource.getRepository(UserEntity);
      
      const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
      const userDataSource = new PostgreSQLUserDataSource(userRepository);
      
      const activityLogRepo = new ActivityLogRepositoryImpl(activityLogDataSource);
      const userRepo = new UserRepositoryImpl(userDataSource);

      const logoutUseCase = new LogoutUseCaseImpl(activityLogRepo, userRepo);

      // Execute logout
      const result = await logoutUseCase.execute(userId);

      return res.status(200).json({
        success: result.success,
        message: result.message,
        data: {
          userId: userId,
          loggedOutAt: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('Logout route error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error during logout'
      });
    }
  });

  return router;
}