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
exports.AssignFeaturesToRole = void 0;
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class AssignFeaturesToRole {
    constructor(featureRepository, activityLogService) {
        this.featureRepository = featureRepository;
        this.activityLogService = activityLogService;
    }
    execute(request) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Validation
                if (!request.roleId) {
                    return {
                        success: false,
                        message: 'Valid role ID is required'
                    };
                }
                // if (!request.featureIds || !Array.isArray(request.featureIds) || request.featureIds.length === 0) {
                //     return {
                //         success: false,
                //         message: 'At least one feature is required'
                //     };
                // }
                // Validate all feature IDs are non-empty strings and follow expected format
                const invalidFeatureIds = request.featureIds.filter(id => {
                    // Check if it's a non-empty string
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
                yield this.featureRepository.assignFeaturesToRole(request.roleId, uniqueFeatureIds);
                // need to add the activity logs for this
                yield this.activityLogService.logActivity(request.performedByUserId, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.FEATURES_ASSIGNED_TO_ROLE, `Assigned features ${uniqueFeatureIds.join(", ")} to role ${request.roleId}`);
                return {
                    success: true,
                    message: 'Features assigned to role successfully'
                };
            }
            catch (error) {
                console.error('AssignFeaturesToRole error:', error);
                // Handle specific error messages
                if (error instanceof Error) {
                    if (error.message.includes('Role with id') && error.message.includes('not found')) {
                        return {
                            success: false,
                            message: 'Role not found'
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
                    message: 'Failed to assign features to role'
                };
            }
        });
    }
}
exports.AssignFeaturesToRole = AssignFeaturesToRole;
