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
import { SuccessHttpStatusCode } from '../../config/success.http.status.codes';
import successCodes from '../../config/success.codes';
import { ErrorHttpStatusCode } from '../../config/error.http.status.codes';
import { ErrorMessages } from '../../config/error.messages';

export default function AuthRouter(loginUseCase: LoginUseCase): Router {
  const router = Router();

  router.post('/login', async (req: Request, res: Response): Promise<void> => {
    try {
      // Validate request body
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        res.status(ErrorHttpStatusCode.UNAUTHORIZED).json({
          status: ErrorHttpStatusCode.UNAUTHORIZED,
          message: ErrorMessages.E15,
          errors: error.details.map(detail => detail.message)
        });
        return;
      }

      // Execute login use case
      const result = await loginUseCase.execute(value);

      // send the response
      res.status(SuccessHttpStatusCode.OK).json({
        status: SuccessHttpStatusCode.OK,
        message: successCodes.LOGIN_SUCCESS,
        data: result
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      
      // Handle specific authentication errors
      if (errorMessage.includes('Invalid email or password')) {
        res.status(ErrorHttpStatusCode.UNAUTHORIZED).json({
          status: ErrorHttpStatusCode.UNAUTHORIZED,
          message: successCodes.INVALID_CREDENTIALS
        });
        return;
      }

      if (errorMessage.includes('Account is deactivated')) {
        res.status(ErrorHttpStatusCode.UNAUTHORIZED).json({
          status: ErrorHttpStatusCode.UNAUTHORIZED,
          message: successCodes.ACCOUNT_DEACTIVATED
        });
        return;
      }

      res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
        status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
        message: successCodes.INTERNAL_SERVER_ERROR
      });
    }
  });

  router.get('/logout/:userId', async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);

      if (!userId || isNaN(userId)) {
        return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
          status: ErrorHttpStatusCode.BAD_REQUEST,
          message: successCodes.INVALID_ID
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

      return res.status(SuccessHttpStatusCode.OK).json({
        success: result.success,
        message: result.message,
        data: {
          userId: userId,
          loggedOutAt: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('Logout route error:', error);
      return res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
        status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
        message: successCodes.INTERNAL_SERVER_ERROR
      });
    }
  });

  return router;
}