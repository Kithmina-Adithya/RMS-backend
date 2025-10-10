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
exports.Login = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class Login {
    constructor(authRepository, jwtSecret, jwtExpiresIn = '24h', activityLogService, featureRepository) {
        this.authRepository = authRepository;
        this.jwtSecret = jwtSecret;
        this.jwtExpiresIn = jwtExpiresIn;
        this.activityLogService = activityLogService;
        this.featureRepository = featureRepository;
    }
    execute(loginData) {
        return __awaiter(this, void 0, void 0, function* () {
            const { email, password } = loginData;
            // Find user by email
            const user = yield this.authRepository.findUserByEmail(email);
            if (!user) {
                throw new Error('Invalid email or password');
            }
            // Check if user is active
            if (!user.is_active) {
                throw new Error('Account is deactivated');
            }
            // Validate password
            const isPasswordValid = yield this.authRepository.validatePassword(password, user.password);
            if (!isPasswordValid) {
                throw new Error('Invalid email or password');
            }
            // Get features for the user's role
            let feature_ids = [];
            if (user.role_id) {
                const features = yield this.featureRepository.getFeaturesByUserId(user.id);
                feature_ids = features.map(feature => feature.feature_id);
            }
            // Create JWT token
            const tokenPayload = {
                userId: user.id,
                email: user.email,
                roleId: user.role_id,
                job_profile_id: user.job_profile_id,
                features: feature_ids
            };
            const signOptions = {
                expiresIn: this.jwtExpiresIn
            };
            const token = jsonwebtoken_1.default.sign(tokenPayload, this.jwtSecret, signOptions);
            // log the activity - Add debugging
            console.log('Logging activity for user ID:', user.id, 'Type:', typeof user.id);
            if (!user.id) {
                console.error('User ID is null or undefined!');
            }
            try {
                yield this.activityLogService.logActivity(user.id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.LOGIN);
            }
            catch (error) {
                console.error('Failed to log activity:', error);
                // Don't throw here to prevent login failure due to activity log issues
            }
            // Return response without password
            return {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    profile_picture_url: user.profile_picture_url,
                    role_id: user.role_id,
                    department_id: user.department_id,
                    is_active: user.is_active,
                    job_profile_id: user.job_profile_id,
                    feature_ids: feature_ids
                },
                token,
                expiresIn: this.jwtExpiresIn
            };
        });
    }
}
exports.Login = Login;
