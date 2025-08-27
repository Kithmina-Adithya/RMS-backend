import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { AssignFeaturesToRoleUseCase } from "../../interfaces/use-cases/features/get-features-use-case";
import { AssignFeaturesToRoleRequest, AssignFeaturesToRoleResponse } from "../../models/feature";

export class AssignFeaturesToRole implements AssignFeaturesToRoleUseCase{
    private featureRepository: FeatureRepository;

    constructor(featureRepository: FeatureRepository) {
        this.featureRepository = featureRepository;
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

            if (!request.featureIds || !Array.isArray(request.featureIds) || request.featureIds.length === 0) {
                return {
                    success: false,
                    message: 'At least one feature ID is required'
                };
            }

            // Validate all feature IDs are positive numbers
            const invalidFeatureIds = request.featureIds.filter(id => !id || id <= 0);
            if (invalidFeatureIds.length > 0) {
                return {
                    success: false,
                    message: 'All feature IDs must be valid positive numbers'
                };
            }

            await this.featureRepository.assignFeaturesToRole(request.roleId, request.featureIds);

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