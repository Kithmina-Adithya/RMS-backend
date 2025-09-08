import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { AssignFeaturesToRoleUseCase } from "../../interfaces/use-cases/features/get-features-use-case";
import { AssignFeaturesToRoleRequest, AssignFeaturesToRoleResponse } from "../../models/feature";
import { ActivityLogService } from "../../services/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";

export class AssignFeaturesToRole implements AssignFeaturesToRoleUseCase{
    private featureRepository: FeatureRepository;
    private activityLogService: ActivityLogService;

    constructor(featureRepository: FeatureRepository, activityLogService: ActivityLogService) {
        this.featureRepository = featureRepository;
        this.activityLogService = activityLogService;
    }

    async execute(request: AssignFeaturesToRoleRequest): Promise<AssignFeaturesToRoleResponse> {
        try {
            // Validation
            if (!request.roleId) {
                return {
                    success: false,
                    message: 'Valid role ID is required'
                };
            }

            // features can be an empty array to remove all features from a role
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
                        
            await this.featureRepository.assignFeaturesToRole(request.roleId, uniqueFeatureIds);

            // need to add the activity logs for this
            await this.activityLogService.logActivity(request.performedByUserId, ACTIVITY_LOG_ACTIONS.FEATURES_ASSIGNED_TO_ROLE, `Assigned features ${uniqueFeatureIds.join(", ")} to role ${request.roleId}`);

            return {
                success: true,
                message: 'Features assigned to role successfully'
            };
        } catch (error) {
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
    }
}