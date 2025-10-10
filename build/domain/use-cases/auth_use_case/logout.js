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
exports.LogoutUseCaseImpl = void 0;
const activity_log_1 = require("../../models/activity-log");
class LogoutUseCaseImpl {
    constructor(activityLogRepository, userRepository) {
        this.activityLogRepository = activityLogRepository;
        this.userRepository = userRepository;
    }
    execute(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // verify the user existis before logging activity
                const user = yield this.userRepository.existsById(userId);
                if (!user) {
                    throw new Error('User not found');
                }
                // Create activity log entry for logout
                const activityLog = new activity_log_1.ActivityLog(userId, 'LOGOUT');
                yield this.activityLogRepository.createActivityLog(activityLog);
                return {
                    success: true,
                    message: 'User logged out successfully'
                };
            }
            catch (error) {
                console.error('Logout error:', error);
                if (error instanceof Error && error.message === 'User not found') {
                    throw new Error('Invalid user ID: User does not exist');
                }
                throw new Error('Failed to logout user');
            }
        });
    }
}
exports.LogoutUseCaseImpl = LogoutUseCaseImpl;
