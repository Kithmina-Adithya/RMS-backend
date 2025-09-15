import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { AssignFeaturesToUserUseCase } from "../../interfaces/use-cases/features/get-features-use-case";
import { AssignFeaturesToUserRequest, AssignFeaturesToUserResponse } from "../../models/feature";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { FeatureEmailService } from "../../services/Email/feature-email-service";
import { UserRepository } from "../../interfaces/repositories/user-repository";

export class AssignFeaturesToUser implements AssignFeaturesToUserUseCase {
    private featureRepository: FeatureRepository;
    private activityLogService: ActivityLogService;
    private emailService: FeatureEmailService;
    private userRepository: UserRepository;

    constructor(featureRepository: FeatureRepository, activityLogService: ActivityLogService, emailService: FeatureEmailService, userRepository: UserRepository) {
        this.featureRepository = featureRepository;
        this.activityLogService = activityLogService;
        this.emailService = emailService;
        this.userRepository = userRepository;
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

            // Get user details before assignment for email notification
            const user = await this.userRepository.findById(request.userId);
            if (!user) {
                return {
                    success: false,
                    message: 'User not found'
                };
            }

            // Get feature details for email notification
            const features = await this.featureRepository.getFeaturesByIds(uniqueFeatureIds);
            if (features.length !== uniqueFeatureIds.length) {
                const foundFeatureIds = features.map(f => f.feature_id);
                const missingFeatureIds = uniqueFeatureIds.filter(id => !foundFeatureIds.includes(id));
                console.warn(`Features not found: ${missingFeatureIds.join(', ')}`);
            }
            await this.featureRepository.assignFeaturesToUser(request.userId, uniqueFeatureIds);

            // Send email notification after successful assignment
            if (user.email && features.length > 0) {
                try {
                    const emailSent = await this.emailService.sendFeatureAssignmentEmail(
                        user.email,
                        user.name || user.name,
                        features
                    );

                    if (!emailSent) {
                        console.warn(`Failed to send feature assignment email to ${user.email}`);
                    } else {
                        console.log(`Feature assignment email sent successfully to ${user.email}`);
                    }
                } catch (emailError) {
                    console.error('Error sending feature assignment email:', emailError);
                    // Don't fail the entire operation if email fails
                }
            }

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