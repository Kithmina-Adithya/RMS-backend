import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { AssignFeaturesToUserUseCase } from "../../interfaces/use-cases/features/get-features-use-case";
import { AssignFeaturesToUserRequest, AssignFeaturesToUserResponse } from "../../models/feature";
import { ActivityLogService } from "../../services/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";

export class AssignFeaturesToUser implements AssignFeaturesToUserUseCase {
    private featureRepository: FeatureRepository;
    private activityLogService: ActivityLogService;

    constructor(featureRepository: FeatureRepository, activityLogService: ActivityLogService) {
        this.featureRepository = featureRepository;
        this.activityLogService = activityLogService;
    }

    async execute(request: AssignFeaturesToUserRequest): Promise<AssignFeaturesToUserResponse> {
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

            await this.featureRepository.assignFeaturesToUser(request.userId, uniqueFeatureIds);

            // add the activity logs for this
            await this.activityLogService.logActivity(request.performedByUserId, ACTIVITY_LOG_ACTIONS.FEATURES_ASSIGNED_TO_USER, `Assigned features ${uniqueFeatureIds.join(", ")} to user ${request.userId}`);

            return {
                success: true,
                message: 'Custom features assigned to user successfully'
            };
        } catch (error) {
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
    }
}