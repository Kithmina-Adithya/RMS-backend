"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const feature_repository_1 = require("../../domain/repositories/feature-repository");
const feature_data_source_1 = require("../../data/data-sources/postgresql/feature-data-source");
const get_feature_by_role_1 = require("../../domain/use-cases/feature_use_cases/get-feature-by-role");
const assign_feature_to_role_1 = require("../../domain/use-cases/feature_use_cases/assign-feature-to-role");
const get_all_features_1 = require("../../domain/use-cases/feature_use_cases/get-all-features");
const get_features_by_user_1 = require("../../domain/use-cases/feature_use_cases/get-features-by-user");
const assign_features_to_user_1 = require("../../domain/use-cases/feature_use_cases/assign-features-to-user");
const remove_feature_from_user_1 = require("../../domain/use-cases/feature_use_cases/remove-feature-from-user");
const nodemailer_email_provider_1 = require("../../infrastructure/services/nodemailer-email-provider");
const feature_email_service_1 = require("../../domain/services/Email/feature-email-service");
const datasource_1 = require("../../infrastructure/connection/datasource");
const activity_log_entity_1 = require("../../infrastructure/entities/activity-log-entity");
const activity_log_service_1 = require("../../domain/services/Activity_Logs/activity-log-service");
const activity_log_repository_1 = require("../../domain/repositories/activity-log-repository");
const activity_log_data_source_1 = require("../../data/data-sources/postgresql/activity-log-data-source");
const user_entity_1 = require("../../infrastructure/entities/user-entity");
const user_data_source_1 = require("../../data/data-sources/postgresql/user-data-source");
const user_repository_1 = require("../../domain/repositories/user-repository");
const success_codes_1 = __importDefault(require("../../config/success.codes"));
function FeatureRouter() {
    const router = express_1.default.Router();
    // Initialize feature dependencies
    const featureDataSource = new feature_data_source_1.FeatureDataSourceImpl();
    const featureRepository = new feature_repository_1.FeatureRepositoryImpl(featureDataSource);
    // Initialize email service dependencies
    const emailProvider = new nodemailer_email_provider_1.NodemailerEmailProvider();
    const featureEmailService = new feature_email_service_1.FeatureEmailService(emailProvider);
    // Initialize activity log dependencies
    const activityLogRepository = datasource_1.AppDataSource.getRepository(activity_log_entity_1.ActivityLogEntity);
    const activityLogDataSource = new activity_log_data_source_1.ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new activity_log_repository_1.ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new activity_log_service_1.ActivityLogService(activityLogRepositoryImpl);
    // Initialize user dependencies
    const userRepository = datasource_1.AppDataSource.getRepository(user_entity_1.UserEntity);
    const userDataSource = new user_data_source_1.PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new user_repository_1.UserRepositoryImpl(userDataSource);
    // Initialize use cases
    const getFeaturesUseCase = new get_feature_by_role_1.GetFeaturesByRole(featureRepository);
    const getFeaturesByUserUseCase = new get_features_by_user_1.GetFeaturesByUser(featureRepository);
    const assignFeaturesUseCase = new assign_feature_to_role_1.AssignFeaturesToRole(featureRepository, activityLogService);
    const assignFeaturesToUserUseCase = new assign_features_to_user_1.AssignFeaturesToUser(featureRepository, activityLogService, featureEmailService, userRepositoryImpl);
    const removeFeatureFromUserUseCase = new remove_feature_from_user_1.RemoveFeatureFromUser(featureRepository, activityLogService);
    const getAllFeaturesUseCase = new get_all_features_1.GetAllFeatures(featureRepository);
    // GET /features - Get all features
    // should change to '/'
    router.get('/', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield getAllFeaturesUseCase.execute();
            if (result.success) {
                res.status(200).json(result);
            }
            else {
                res.status(400).json(result);
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: success_codes_1.default.INTERNAL_SERVER_ERROR,
            });
        }
    }));
    // GET /feature/role/:roleId - Get features by role ID
    router.get('/role/:roleId', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const roleId = parseInt(req.params.roleId);
            if (isNaN(roleId)) {
                return res.status(400).json({
                    success: false,
                    message: success_codes_1.default.INVALID_ID
                });
            }
            const result = yield getFeaturesUseCase.execute({ roleId });
            if (result.success) {
                res.status(200).json(result);
            }
            else {
                res.status(400).json(result);
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: success_codes_1.default.INTERNAL_SERVER_ERROR
            });
        }
    }));
    // GET /features/user/:userId - Get custom features by user ID
    router.get('/user/:userId', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const userId = parseInt(req.params.userId);
            if (isNaN(userId)) {
                return res.status(400).json({
                    success: false,
                    message: success_codes_1.default.INVALID_ID
                });
            }
            const result = yield getFeaturesByUserUseCase.execute({ userId });
            if (result.success) {
                res.status(200).json(result);
            }
            else {
                res.status(400).json(result);
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: success_codes_1.default.INTERNAL_SERVER_ERROR
            });
        }
    }));
    // POST /features/assign - Assign features to role
    router.post('/assign/role', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const { roleId, featureIds, performedByUserId } = req.body;
            if (!roleId || !featureIds || !Array.isArray(featureIds)) {
                return res.status(400).json({
                    success: false,
                    message: 'Role ID and feature IDs array are required'
                });
            }
            // Validate roleId is a number
            const parsedRoleId = parseInt(roleId);
            if (isNaN(parsedRoleId)) {
                return res.status(400).json({
                    success: false,
                    message: success_codes_1.default.INVALID_ID
                });
            }
            const result = yield assignFeaturesUseCase.execute({
                roleId: parsedRoleId,
                featureIds: featureIds.map((id) => id.trim()),
                performedByUserId: performedByUserId
            });
            if (result.success) {
                res.status(200).json(result);
            }
            else {
                res.status(400).json(result);
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: success_codes_1.default.INTERNAL_SERVER_ERROR
            });
        }
    }));
    // POST /features/assign/user - Assign custom features to user
    router.post('/assign/user', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const { userId, featureIds, performedByUserId } = req.body;
            if (!userId || !featureIds || !Array.isArray(featureIds)) {
                return res.status(400).json({
                    success: false,
                    message: 'User ID and feature IDs array are required'
                });
            }
            const parsedUserId = parseInt(userId);
            if (isNaN(parsedUserId)) {
                return res.status(400).json({
                    success: false,
                    message: success_codes_1.default.INVALID_ID
                });
            }
            const result = yield assignFeaturesToUserUseCase.execute({
                userId: parsedUserId,
                featureIds: featureIds.map((id) => id.trim()),
                performedByUserId: performedByUserId
            });
            if (result.success) {
                res.status(200).json(result);
            }
            else {
                res.status(400).json(result);
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: success_codes_1.default.INTERNAL_SERVER_ERROR
            });
        }
    }));
    // DELETE /features/user/:userId/feature/:featureId - Remove custom feature from user
    router.delete('/user/:userId/feature/:featureId', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const userId = parseInt(req.params.userId);
            const featureId = req.params.featureId;
            const performedByUserId = parseInt(req.body.performedByUserId);
            if (isNaN(userId)) {
                return res.status(400).json({
                    success: false,
                    message: success_codes_1.default.INVALID_ID
                });
            }
            if (!featureId || featureId.trim().length === 0) {
                return res.status(400).json({
                    success: false,
                    message: success_codes_1.default.INVALID_ID
                });
            }
            const result = yield removeFeatureFromUserUseCase.execute({
                userId,
                featureId: featureId.trim(),
                performedByUserId
            });
            if (result.success) {
                res.status(200).json(result);
            }
            else {
                res.status(400).json(result);
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: success_codes_1.default.INTERNAL_SERVER_ERROR
            });
        }
    }));
    return router;
}
exports.default = FeatureRouter;
