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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateUser = void 0;
const activity_log_actions_1 = require("../../constants/activity-log-actions");
const error_codes_1 = require("../../../config/error.codes");
const Errors_1 = require("../../../utils/Errors");
const error_types_1 = require("../../../config/error.types");
const error_messages_1 = require("../../../config/error.messages");
class CreateUser {
    constructor(userRepository, activityLogService, emailService) {
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.emailService = emailService;
    }
    execute(userData) {
        return __awaiter(this, void 0, void 0, function* () {
            // Basic validation
            if (!userData.id || !userData.email || !userData.name || !userData.password || !userData.job_profile_id) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, error_messages_1.ErrorMessages.E13, true, error_types_1.ErrorTypes.DATA);
            }
            // Validate ID format (should be a number like 300006)
            if (userData.id <= 0 || !Number.isInteger(userData.id)) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E12, error_messages_1.ErrorMessages.E12, true, error_types_1.ErrorTypes.DATA);
            }
            // Check if ID already exists
            const existingUser = yield this.userRepository.existsById(userData.id);
            if (existingUser) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E2, `User with ID ${userData.id} already exists`, true, error_types_1.ErrorTypes.DATA);
            }
            // Check if email already exists
            const existingEmail = yield this.userRepository.existsByEmail(userData.email);
            if (existingEmail) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E1, `User with email ${userData.email} already exists`, true, error_types_1.ErrorTypes.DATA);
            }
            // Email format validation
            // check the email is matching the @orelit.com domain
            // const emailDomain = userData.email.split("@")[1];
            // if (emailDomain !== "orelit.com") {
            //   throw new BadRequestError(
            //         ErrorCodes.E2,
            //         "Email must be from the @orelit.com domain",
            //         true,
            //         ErrorTypes.DATA
            //     );
            // }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(userData.email)) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E1, "Invalid email format", true, error_types_1.ErrorTypes.DATA);
            }
            yield this.activityLogService.logUserAction(userData.performedByUserId, userData.id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.USER_CREATED);
            const createdUser = yield this.userRepository.create(userData);
            // Send welcome email after successful user creation
            try {
                const emailSent = yield this.emailService.sendWelcomeEmail(userData.email, userData.name, userData.password);
                if (!emailSent) {
                    console.warn(`Failed to send welcome email to ${userData.email}`);
                }
                else {
                    console.log(`Welcome email sent successfully to ${userData.email}`);
                }
            }
            catch (emailError) {
                console.error('Error sending welcome email:', emailError);
            }
            return createdUser;
        });
    }
}
exports.CreateUser = CreateUser;
