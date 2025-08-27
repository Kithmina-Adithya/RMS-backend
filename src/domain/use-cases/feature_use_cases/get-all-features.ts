import { GetAllFeaturesUseCase } from "../../interfaces/use-cases/features/get-features-use-case";
import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { GetAllFeaturesResponse } from "../../models/feature";

export class GetAllFeatures implements GetAllFeaturesUseCase{
    private featureRepository: FeatureRepository;

    constructor(featureRepository: FeatureRepository) {
        this.featureRepository = featureRepository;
    }

    async execute(): Promise<GetAllFeaturesResponse> {
        try {
            const features = await this.featureRepository.getAllFeatures();

            return {
                success: true,
                message: 'All features retrieved successfully',
                data: features
            };
        } catch (error) {
            console.error('GetAllFeatures error:', error);
            return {
                success: false,
                message: 'Failed to retrieve features'
            };
        }
    }
}