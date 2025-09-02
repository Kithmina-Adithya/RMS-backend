import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { GetFeaturesByUserUseCase } from "../../interfaces/use-cases/features/get-features-use-case";
import { GetFeaturesByUserRequest, GetFeaturesByUserResponse } from "../../models/feature";

export class GetFeaturesByUser implements GetFeaturesByUserUseCase {
    private featureRepository: FeatureRepository;

    constructor(featureRepository: FeatureRepository) {
        this.featureRepository = featureRepository;
    }

    async execute(request: GetFeaturesByUserRequest): Promise<GetFeaturesByUserResponse> {
        try {
            if (!request.userId || request.userId <= 0) {
                return {
                    success: false,
                    message: 'Valid user ID is required'
                };
            }

            const features = await this.featureRepository.getFeaturesByUserId(request.userId);

            return {
                success: true,
                message: 'Features retrieved successfully',
                data: features
            };
        } catch (error) {
            console.error('GetFeaturesByUser error:', error);
            return {
                success: false,
                message: 'Failed to retrieve features for user'
            };
        }
    }
}