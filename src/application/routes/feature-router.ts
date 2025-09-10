import express, { Router }  from "express";
import { Request, Response } from "express";
import { FeatureRepositoryImpl } from "../../domain/repositories/feature-repository";
import { FeatureDataSourceImpl } from "../../data/data-sources/postgresql/feature-data-source";
import { GetFeaturesByRole } from "../../domain/use-cases/feature_use_cases/get-feature-by-role";
import { AssignFeaturesToRole } from "../../domain/use-cases/feature_use_cases/assign-feature-to-role";
import { GetAllFeatures } from "../../domain/use-cases/feature_use_cases/get-all-features";
import { GetFeaturesByUser } from "../../domain/use-cases/feature_use_cases/get-features-by-user";
import { AssignFeaturesToUser } from "../../domain/use-cases/feature_use_cases/assign-features-to-user";
import { RemoveFeatureFromUser } from "../../domain/use-cases/feature_use_cases/remove-feature-from-user";
import { NodemailerEmailProvider } from "../../infrastructure/services/nodemailer-email-provider";
import { FeatureEmailService } from "../../domain/services/feature-email-service";
import { AppDataSource } from "../../infrastructure/connection/datasource";
import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import { ActivityLogService } from "../../domain/services/activity-log-service";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { PostgreSQLUserDataSource } from "../../data/data-sources/postgresql/user-data-source";
import { UserRepositoryImpl } from "../../domain/repositories/user-repository";
import { SuccessHttpStatusCode } from "../../config/success.http.status.codes";
import successCodes from "../../config/success.codes";
import { ErrorHttpStatusCode } from "../../config/error.http.status.codes";

export default function FeatureRouter() {
    const router = express.Router();

    // Initialize feature dependencies
    const featureDataSource = new FeatureDataSourceImpl();
    const featureRepository = new FeatureRepositoryImpl(featureDataSource);

    // Initialize email service dependencies
    const emailProvider = new NodemailerEmailProvider();
    const featureEmailService = new FeatureEmailService(emailProvider);

    // Initialize activity log dependencies
    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    // Initialize user dependencies
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

    // Initialize use cases
    const getFeaturesUseCase = new GetFeaturesByRole(featureRepository);
    const getFeaturesByUserUseCase = new GetFeaturesByUser(featureRepository);
    const assignFeaturesUseCase = new AssignFeaturesToRole(featureRepository, activityLogService);
    const assignFeaturesToUserUseCase = new AssignFeaturesToUser(featureRepository, activityLogService, featureEmailService, userRepositoryImpl);
    const removeFeatureFromUserUseCase = new RemoveFeatureFromUser(featureRepository, activityLogService);
    const getAllFeaturesUseCase = new GetAllFeatures(featureRepository);

    // GET /features - Get all features
    // should change to '/'
    router.get('/', async (req, res) => {
        try {
            const result = await getAllFeaturesUseCase.execute();
            
            if (result.success) {
                res.status(SuccessHttpStatusCode.OK).json(result);
            } else {
                res.status(ErrorHttpStatusCode.BAD_REQUEST).json(result);
            }
        } catch (error) {
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: successCodes.INTERNAL_SERVER_ERROR,
            });
        }
    });

    // GET /feature/role/:roleId - Get features by role ID
    router.get('/role/:roleId', async (req, res) => {
        try {
            const roleId = parseInt(req.params.roleId);
            
            if (isNaN(roleId)) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    status: ErrorHttpStatusCode.BAD_REQUEST,
                    message: successCodes.INVALID_ID
                });
            }

            const result = await getFeaturesUseCase.execute({ roleId });

            if (result.success) {
                res.status(SuccessHttpStatusCode.OK).json(result);
            } else {
                res.status(ErrorHttpStatusCode.BAD_REQUEST).json(result);
            }
        } catch (error) {
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: successCodes.INTERNAL_SERVER_ERROR
            });
        }
    });

    // GET /features/user/:userId - Get custom features by user ID
    router.get('/user/:userId', async (req, res) => {
        try {
            const userId = parseInt(req.params.userId);
            
            if (isNaN(userId)) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    status: ErrorHttpStatusCode.BAD_REQUEST,
                    message: successCodes.INVALID_ID
                });
            }

            const result = await getFeaturesByUserUseCase.execute({ userId });

            if (result.success) {
                res.status(SuccessHttpStatusCode.OK).json(result);
            } else {
                res.status(ErrorHttpStatusCode.BAD_REQUEST).json(result);
            }
        } catch (error) {
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: successCodes.INTERNAL_SERVER_ERROR
            });
        }
    });

    // POST /features/assign - Assign features to role
    router.post('/assign/role', async (req, res) => {
        try {
            const { roleId, featureIds, performedByUserId } = req.body;

            if (!roleId || !featureIds || !Array.isArray(featureIds)) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    status: ErrorHttpStatusCode.BAD_REQUEST,
                    message: 'Role ID and feature IDs array are required'
                });
                
            }

            // Validate roleId is a number
            const parsedRoleId = parseInt(roleId);
            if (isNaN(parsedRoleId)) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    status: ErrorHttpStatusCode.BAD_REQUEST,
                    message: successCodes.INVALID_ID
                });
            }

            const result = await assignFeaturesUseCase.execute({
                roleId: parsedRoleId,
                featureIds: featureIds.map((id: any) => id.trim()),
                performedByUserId: performedByUserId
            });
            
            if (result.success) {
                res.status(SuccessHttpStatusCode.OK).json(result);
            } else {
                res.status(ErrorHttpStatusCode.BAD_REQUEST).json(result);
            }
        } catch (error) {
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: successCodes.INTERNAL_SERVER_ERROR
            });
        }
    });

    // POST /features/assign/user - Assign custom features to user
    router.post('/assign/user', async (req, res) => {
        try {
            const { userId, featureIds, performedByUserId } = req.body;

            if (!userId || !featureIds || !Array.isArray(featureIds)) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    status: ErrorHttpStatusCode.BAD_REQUEST,
                    message: 'User ID and feature IDs array are required'
                });
            }

            const parsedUserId = parseInt(userId);
            if (isNaN(parsedUserId)) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    status: ErrorHttpStatusCode.BAD_REQUEST,
                    message: successCodes.INVALID_ID
                });
            }

            const result = await assignFeaturesToUserUseCase.execute({
                userId: parsedUserId,
                featureIds: featureIds.map((id: any) => id.trim()),
                performedByUserId: performedByUserId
            });
            
            if (result.success) {
                res.status(SuccessHttpStatusCode.OK).json(result);
            } else {
                res.status(ErrorHttpStatusCode.BAD_REQUEST).json(result);
            }
        } catch (error) {
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: successCodes.INTERNAL_SERVER_ERROR
            });
        }
    });

    // DELETE /features/user/:userId/feature/:featureId - Remove custom feature from user
    router.delete('/user/:userId/feature/:featureId', async (req, res) => {
        try {
            const userId = parseInt(req.params.userId);
            const featureId = req.params.featureId;
            const performedByUserId = parseInt(req.body.performedByUserId);
            
            if (isNaN(userId)) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    status: ErrorHttpStatusCode.BAD_REQUEST,
                    message: successCodes.INVALID_ID
                });
            }

            if (!featureId || featureId.trim().length === 0) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    status: ErrorHttpStatusCode.BAD_REQUEST,
                    message: successCodes.INVALID_ID
                });
            }

            const result = await removeFeatureFromUserUseCase.execute({
                userId,
                featureId: featureId.trim(),
                performedByUserId
            });

            if (result.success) {
                res.status(SuccessHttpStatusCode.OK).json(result);
            } else {
                res.status(ErrorHttpStatusCode.BAD_REQUEST).json(result);
            }
        } catch (error) {
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: successCodes.INTERNAL_SERVER_ERROR
            });
        }
    });

    return router;
}