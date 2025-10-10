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
exports.UpdateUser = void 0;
const activity_log_actions_1 = require("../../constants/activity-log-actions");
const error_messages_1 = require("../../../config/error.messages");
const Errors_1 = require("../../../utils/Errors");
const error_codes_1 = require("../../../config/error.codes");
const error_types_1 = require("../../../config/error.types");
class UpdateUser {
    constructor(userRepository, activityLogService, emailService) {
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.emailService = emailService;
    }
    execute(userData) {
        return __awaiter(this, void 0, void 0, function* () {
            // Basic validation
            if (!userData.id) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E9, error_messages_1.ErrorMessages.E9, true, error_types_1.ErrorTypes.DATA);
            }
            // Validate ID format
            if (userData.id <= 0 || !Number.isInteger(userData.id)) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E12, error_messages_1.ErrorMessages.E12, true, error_types_1.ErrorTypes.DATA);
            }
            // Check if user exists
            const existingUser = yield this.userRepository.findById(userData.id);
            if (!existingUser) {
                throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E11, `User with ID ${userData.id} not found`, true, error_types_1.ErrorTypes.DATA);
            }
            yield this.activityLogService.logUserAction(userData.performedByUserId, userData.id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.USER_UPDATED);
            const updatedUser = yield this.userRepository.update(userData.id, userData);
            // send the email after updating the user
            try {
                const emailSent = yield this.emailService.sendUserUpdatedEmail(existingUser.email, existingUser.name, userData);
                if (!emailSent) {
                    console.warn(`Failed to send user updated email to ${existingUser.email}`);
                }
                else {
                    console.log(`User updated email sent successfully to ${existingUser.email}`);
                }
            }
            catch (emailError) {
                console.error('Error sending user updated email:', emailError);
            }
            return updatedUser;
        });
    }
}
exports.UpdateUser = UpdateUser;
