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
exports.RemoveFeatureFromUser = void 0;
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class RemoveFeatureFromUser {
    constructor(featureRepository, activityLogService) {
        this.featureRepository = featureRepository;
        this.activityLogService = activityLogService;
    }
    execute(request) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!request.userId || request.userId <= 0) {
                    return {
                        success: false,
                        message: 'Valid user ID is required'
                    };
                }
                if (!request.featureId || typeof request.featureId !== 'string' || request.featureId.trim().length === 0) {
                    return {
                        success: false,
                        message: 'Valid feature ID is required'
                    };
                }
                yield this.featureRepository.removeFeatureFromUser(request.userId, request.featureId.trim());
                // add activity logs
                yield this.activityLogService.logActivity(request.performedByUserId, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.FEATURE_REMOVED_FROM_USER, `Removed feature ${request.featureId.trim()} from user ${request.userId}`);
                return {
                    success: true,
                    message: 'Custom feature removed from user successfully'
                };
            }
            catch (error) {
                console.error('RemoveFeatureFromUser error:', error);
                if (error instanceof Error) {
                    if (error.message.includes('User with id') && error.message.includes('not found')) {
                        return {
                            success: false,
                            message: 'User not found'
                        };
                    }
                    if (error.message.includes('Feature with id') && error.message.includes('not found')) {
                        return {
                            success: false,
                            message: 'Feature not found'
                        };
                    }
                    if (error.message.includes('not assigned to user')) {
                        return {
                            success: false,
                            message: 'Feature is not assigned to this user'
                        };
                    }
                }
                return {
                    success: false,
                    message: 'Failed to remove custom feature from user'
                };
            }
        });
    }
}
exports.RemoveFeatureFromUser = RemoveFeatureFromUser;
