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
const express_1 = require("express");
const Auth_1 = require("../../validations/Auth");
const logout_1 = require("../../domain/use-cases/auth_use_case/logout");
const activity_log_repository_1 = require("../../domain/repositories/activity-log-repository");
const activity_log_data_source_1 = require("../../data/data-sources/postgresql/activity-log-data-source");
const datasource_1 = require("../../infrastructure/connection/datasource");
const activity_log_entity_1 = require("../../infrastructure/entities/activity-log-entity");
const user_entity_1 = require("../../infrastructure/entities/user-entity");
const user_data_source_1 = require("../../data/data-sources/postgresql/user-data-source");
const user_repository_1 = require("../../domain/repositories/user-repository");
const success_http_status_codes_1 = require("../../config/success.http.status.codes");
const success_codes_1 = __importDefault(require("../../config/success.codes"));
const error_messages_1 = require("../../config/error.messages");
function AuthRouter(loginUseCase) {
    const router = (0, express_1.Router)();
    router.post('/login', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            // Validate request body
            const { error, value } = Auth_1.loginSchema.validate(req.body);
            if (error) {
                res.status(401).json({
                    success: false,
                    message: error_messages_1.ErrorMessages.E15,
                    errors: error.details.map(detail => detail.message)
                });
                return;
            }
            // Execute login use case
            const result = yield loginUseCase.execute(value);
            // send the response
            res.status(success_http_status_codes_1.SuccessHttpStatusCode.OK).json({
                success: true,
                message: success_codes_1.default.LOGIN_SUCCESS,
                data: result
            });
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
            // Handle specific authentication errors
            if (errorMessage.includes('Invalid email or password')) {
                res.status(401).json({
                    success: false,
                    message: success_codes_1.default.INVALID_CREDENTIALS
                });
                return;
            }
            if (errorMessage.includes('Account is deactivated')) {
                res.status(401).json({
                    success: false,
                    message: success_codes_1.default.ACCOUNT_DEACTIVATED
                });
                return;
            }
            console.error('Login route error:', error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.INTERNAL_SERVER_ERROR
            });
        }
    }));
    router.get('/logout/:userId', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const userId = parseInt(req.params.userId);
            if (!userId || isNaN(userId)) {
                return res.status(400).json({
                    success: false,
                    message: success_codes_1.default.INVALID_ID
                });
            }
            // Initialize dependencies
            const activityLogRepository = datasource_1.AppDataSource.getRepository(activity_log_entity_1.ActivityLogEntity);
            const userRepository = datasource_1.AppDataSource.getRepository(user_entity_1.UserEntity);
            const activityLogDataSource = new activity_log_data_source_1.ActivityLogDataSourceImpl(activityLogRepository);
            const userDataSource = new user_data_source_1.PostgreSQLUserDataSource(userRepository);
            const activityLogRepo = new activity_log_repository_1.ActivityLogRepositoryImpl(activityLogDataSource);
            const userRepo = new user_repository_1.UserRepositoryImpl(userDataSource);
            const logoutUseCase = new logout_1.LogoutUseCaseImpl(activityLogRepo, userRepo);
            // Execute logout
            const result = yield logoutUseCase.execute(userId);
            return res.status(success_http_status_codes_1.SuccessHttpStatusCode.OK).json({
                success: result.success,
                message: result.message,
                data: {
                    userId: userId,
                    loggedOutAt: new Date().toISOString()
                }
            });
        }
        catch (error) {
            console.error('Logout route error:', error);
            return res.status(500).json({
                success: false,
                message: success_codes_1.default.INTERNAL_SERVER_ERROR
            });
        }
    }));
    return router;
}
exports.default = AuthRouter;
