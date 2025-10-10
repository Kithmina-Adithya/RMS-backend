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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const create_user_1 = require("../../domain/use-cases/user_use-cases/create-user");
const update_user_1 = require("../../domain/use-cases/user_use-cases/update-user");
const get_all_users_1 = require("../../domain/use-cases/user_use-cases/get-all-users");
const get_user_1 = require("../../domain/use-cases/user_use-cases/get-user");
const delete_user_1 = require("../../domain/use-cases/user_use-cases/delete-user");
const user_repository_1 = require("../../domain/repositories/user-repository");
const user_data_source_1 = require("../../data/data-sources/postgresql/user-data-source");
const user_entity_1 = require("../../infrastructure/entities/user-entity");
const datasource_1 = require("../../infrastructure/connection/datasource");
const validation_middleware_1 = require("../middlewares/validation.middleware");
const User_1 = require("../../validations/User");
const activity_log_repository_1 = require("../../domain/repositories/activity-log-repository");
const activity_log_data_source_1 = require("../../data/data-sources/postgresql/activity-log-data-source");
const activity_log_entity_1 = require("../../infrastructure/entities/activity-log-entity");
const activity_log_service_1 = require("../../domain/services/Activity_Logs/activity-log-service");
const email_service_1 = require("../../domain/services/Email/email-service");
const nodemailer_email_provider_1 = require("../../infrastructure/services/nodemailer-email-provider");
const job_profile_data_source_1 = require("../../data/data-sources/postgresql/job-profile-data-source");
const role_entity_1 = require("../../infrastructure/entities/role-entity");
const role_data_source_1 = require("../../data/data-sources/postgresql/role-data-source");
const multer_1 = require("../../infrastructure/services/multer");
const cloudinary_1 = require("../../infrastructure/connection/cloudinary");
const fs_1 = __importDefault(require("fs"));
const success_http_status_codes_1 = require("../../config/success.http.status.codes");
const success_codes_1 = __importDefault(require("../../config/success.codes"));
const error_http_status_codes_1 = require("../../config/error.http.status.codes");
const feature_middleware_1 = require("../middlewares/feature-middleware");
const Features_1 = require("../../domain/constants/Features");
function UserRouter() {
    const router = express_1.default.Router();
    // Get repository instance
    // Dependency Injection Pattern
    const userRepository = datasource_1.AppDataSource.getRepository(user_entity_1.UserEntity);
    const userDataSource = new user_data_source_1.PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new user_repository_1.UserRepositoryImpl(userDataSource);
    // Activity Log setup
    const activityLogRepository = datasource_1.AppDataSource.getRepository(activity_log_entity_1.ActivityLogEntity);
    const activityLogDataSource = new activity_log_data_source_1.ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new activity_log_repository_1.ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new activity_log_service_1.ActivityLogService(activityLogRepositoryImpl);
    const jobProfileRepository = new job_profile_data_source_1.JobProfileRepositoryImpl();
    const roleRepository = datasource_1.AppDataSource.getRepository(role_entity_1.RoleEntity);
    const roleDataSource = new role_data_source_1.PostgreSQLRoleDataSource(roleRepository);
    // Email service setup
    const emailProvider = new nodemailer_email_provider_1.NodemailerEmailProvider();
    const emailService = new email_service_1.UserEmailService(emailProvider, jobProfileRepository, roleDataSource);
    // Use cases
    // creating the objects for creating the user
    const createUserUseCase = new create_user_1.CreateUser(userRepositoryImpl, activityLogService, emailService);
    const getAllUsersUseCase = new get_all_users_1.GetAllUsers(userRepositoryImpl);
    const deleteUserUseCase = new delete_user_1.DeleteUser(userRepositoryImpl);
    const updateUserUseCase = new update_user_1.UpdateUser(userRepositoryImpl, activityLogService, emailService);
    const getUserUseCase = new get_user_1.GetUser(userRepositoryImpl);
    // POST /api/users - Create a new user
    router.post("/", (0, feature_middleware_1.checkFeatureAccess)(Features_1.FEATURE_IDS.USER_CREATE), (0, validation_middleware_1.validationMiddleware)(User_1.createUserValidation), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const user = yield createUserUseCase.execute(req.body);
            // Remove password from response
            const { password } = user, userResponse = __rest(user, ["password"]);
            res.status(success_http_status_codes_1.SuccessHttpStatusCode.CREATED).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_ADDED,
                data: userResponse
            });
        }
        catch (error) {
            // handle duplicate ID error specifically
            if (error.message.includes("already exists")) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.DUPLICATE).json({
                    success: false,
                    message: error.message + " Duplicate ID found"
                });
            }
            res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_CREATE_DATA
            });
        }
    }));
    // update User PUT - /api/users/:id
    router.put("/:id", (0, validation_middleware_1.validationMiddleware)(User_1.updateUserValidation), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const user = yield updateUserUseCase.execute(req.body);
            // Remove password from response
            const { password } = user, userResponse = __rest(user, ["password"]);
            res.status(success_http_status_codes_1.SuccessHttpStatusCode.OK).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_UPDATED,
                data: userResponse
            });
        }
        catch (error) {
            if (error.message.includes("not found")) {
                res.status(error_http_status_codes_1.ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: error.message || success_codes_1.default.NOT_FOUND
                });
            }
            else {
                res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.message || success_codes_1.default.FAILD_TO_UPDATE_DATA
                });
            }
        }
    }));
    // GET /api/users - Get all users
    router.get("/", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const users = yield getAllUsersUseCase.execute();
            // Map to response format excluding password and including role/job profile names
            const userResponses = users.map(user => ({
                id: user.id,
                name: user.name,
                email: user.email,
                profile_picture_url: user.profile_picture_url,
                is_active: user.is_active,
                role_id: user.role_id,
                role_name: user.role_name,
                job_profile_id: user.job_profile_id,
                job_profile_name: user.job_profile_name,
                department_name: user.department_name
            }));
            res.status(success_http_status_codes_1.SuccessHttpStatusCode.OK).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: userResponses,
                count: userResponses.length
            });
        }
        catch (error) {
            res.status(error_http_status_codes_1.ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_RETRIVE_DATA
            });
        }
    }));
    // GET /api/user/:id - Get user details by giving the id
    router.get("/:id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const user = yield getUserUseCase.execute(parseInt(req.params.id));
            if (user) {
                res.status(success_http_status_codes_1.SuccessHttpStatusCode.OK).json({
                    success: true,
                    message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                    data: user
                });
            }
            else {
                res.status(error_http_status_codes_1.ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: success_codes_1.default.NOT_FOUND
                });
            }
        }
        catch (error) {
            res.status(error_http_status_codes_1.ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_RETRIVE_DATA
            });
        }
    }));
    // DELETE /api/users/:id - Delete a user
    router.delete("/:id", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const id = parseInt(req.params.id);
            // Validate ID
            const { error } = User_1.deleteUserValidation.validate({ id });
            if (error) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: error.details[0].message
                });
            }
            const result = yield deleteUserUseCase.execute(id);
            if (result) {
                res.status(success_http_status_codes_1.SuccessHttpStatusCode.OK).json({
                    success: true,
                    message: success_codes_1.default.SUCCESSFULLY_DATA_DELETED
                });
            }
            else {
                res.status(error_http_status_codes_1.ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: success_codes_1.default.NOT_FOUND
                });
            }
        }
        catch (error) {
            res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_DELETE_DATA
            });
        }
    }));
    router.post('/:id/profileUpload', multer_1.upload.single('profilePicture'), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const userId = parseInt(req.params.id);
            if (!req.file) {
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST).json({
                    success: false,
                    message: success_codes_1.default.FAILD_TO_UPLOAD
                });
            }
            // Check if user exists
            const userExists = yield userRepositoryImpl.existsById(userId);
            if (!userExists) {
                // Clean up uploaded file
                if (fs_1.default.existsSync(req.file.path)) {
                    fs_1.default.unlinkSync(req.file.path);
                }
                return res.status(error_http_status_codes_1.ErrorHttpStatusCode.NOT_FOUND).json({
                    success: false,
                    message: success_codes_1.default.NOT_FOUND
                });
            }
            // Get file extension
            const fileExtension = req.file.originalname.split('.').pop();
            const customFileName = `user_${userId}_profile.${fileExtension}`;
            // Upload to cloudinary with custom filename
            const result = yield cloudinary_1.cloudinary.uploader.upload(req.file.path, {
                folder: 'profilePictures',
                public_id: `profile_pictures/user_${userId}_profile`,
                overwrite: true,
                resource_type: "auto"
            });
            // Update user's profile_picture_url in database
            yield userRepositoryImpl.update(userId, {
                id: userId,
                profile_picture_url: result.secure_url,
                performedByUserId: userId
            });
            // Clean up temporary file
            if (fs_1.default.existsSync(req.file.path)) {
                fs_1.default.unlinkSync(req.file.path);
            }
            res.status(success_http_status_codes_1.SuccessHttpStatusCode.OK).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_UPLOADED,
                data: {
                    url: result.secure_url,
                    public_id: result.public_id
                }
            });
        }
        catch (error) {
            // Clean up temporary file in case of error
            if (req.file && fs_1.default.existsSync(req.file.path)) {
                fs_1.default.unlinkSync(req.file.path);
            }
            res.status(error_http_status_codes_1.ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_UPLOAD
            });
        }
    }));
    return router;
}
exports.default = UserRouter;
