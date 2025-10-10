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
exports.AssignFeaturesToUser = void 0;
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class AssignFeaturesToUser {
    constructor(featureRepository, activityLogService, emailService, userRepository) {
        this.featureRepository = featureRepository;
        this.activityLogService = activityLogService;
        this.emailService = emailService;
        this.userRepository = userRepository;
    }
    execute(request) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Validation
                if (!request.userId || request.userId <= 0) {
                    return {
                        success: false,
                        message: 'Valid user ID is required'
                    };
                }
                // custom features can be an empty array to remove all features from the user
                // if (!request.featureIds || !Array.isArray(request.featureIds) || request.featureIds.length === 0) {
                //     return {
                //         success: false,
                //         message: 'At least one feature is required'
                //     };
                // }
                // Validate all feature IDs are non-empty strings
                const invalidFeatureIds = request.featureIds.filter(id => {
                    if (!id || typeof id !== 'string' || id.trim().length === 0) {
                        return true;
                    }
                    return false;
                });
                if (invalidFeatureIds.length > 0) {
                    return {
                        success: false,
                        message: 'All feature IDs must be valid non-empty strings'
                    };
                }
                const uniqueFeatureIds = [...new Set(request.featureIds.map(id => id.trim()))];
                // Get user details before assignment for email notification
                const user = yield this.userRepository.findById(request.userId);
                if (!user) {
                    return {
                        success: false,
                        message: 'User not found'
                    };
                }
                // Get feature details for email notification
                const features = yield this.featureRepository.getFeaturesByIds(uniqueFeatureIds);
                if (features.length !== uniqueFeatureIds.length) {
                    const foundFeatureIds = features.map(f => f.feature_id);
                    const missingFeatureIds = uniqueFeatureIds.filter(id => !foundFeatureIds.includes(id));
                    console.warn(`Features not found: ${missingFeatureIds.join(', ')}`);
                }
                yield this.featureRepository.assignFeaturesToUser(request.userId, uniqueFeatureIds);
                // Send email notification after successful assignment
                if (user.email && features.length > 0) {
                    try {
                        const emailSent = yield this.emailService.sendFeatureAssignmentEmail(user.email, user.name || user.name, features);
                        if (!emailSent) {
                            console.warn(`Failed to send feature assignment email to ${user.email}`);
                        }
                        else {
                            console.log(`Feature assignment email sent successfully to ${user.email}`);
                        }
                    }
                    catch (emailError) {
                        console.error('Error sending feature assignment email:', emailError);
                        // Don't fail the entire operation if email fails
                    }
                }
                // add the activity logs for this
                yield this.activityLogService.logActivity(request.performedByUserId, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.FEATURES_ASSIGNED_TO_USER, `Assigned features ${uniqueFeatureIds.join(", ")} to user ${request.userId}`);
                return {
                    success: true,
                    message: 'Custom features assigned to user successfully'
                };
            }
            catch (error) {
                console.error('AssignFeaturesToUser error:', error);
                // Handle specific error messages
                if (error instanceof Error) {
                    if (error.message.includes('User with id') && error.message.includes('not found')) {
                        return {
                            success: false,
                            message: 'User not found'
                        };
                    }
                    if (error.message.includes('Some features not found')) {
                        return {
                            success: false,
                            message: 'Some features not found'
                        };
                    }
                }
                return {
                    success: false,
                    message: 'Failed to assign custom features to user'
                };
            }
        });
    }
}
exports.AssignFeaturesToUser = AssignFeaturesToUser;
