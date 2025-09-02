import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { RemoveFeatureFromUserUseCase } from "../../interfaces/use-cases/features/get-features-use-case";
import { RemoveFeatureFromUserRequest, RemoveFeatureFromUserResponse } from "../../models/feature";

export class RemoveFeatureFromUser implements RemoveFeatureFromUserUseCase {
    private featureRepository: FeatureRepository;

    constructor(featureRepository: FeatureRepository) {
        this.featureRepository = featureRepository;
    }

    async execute(request: RemoveFeatureFromUserRequest): Promise<RemoveFeatureFromUserResponse> {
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

            await this.featureRepository.removeFeatureFromUser(request.userId, request.featureId.trim());

            return {
                success: true,
                message: 'Custom feature removed from user successfully'
            };
        } catch (error) {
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
    }
}