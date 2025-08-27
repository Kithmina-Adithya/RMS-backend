import { FeatureRepository } from "../../interfaces/repositories/feature-repository";
import { GetFeaturesUseCase } from "../../interfaces/use-cases/features/get-features-use-case";
import { GetFeaturesByRoleRequest, GetFeaturesByRoleResponse } from "../../models/feature";

export class GetFeaturesByRole implements GetFeaturesUseCase {
  private featureRepository: FeatureRepository;

  constructor(featureRepository: FeatureRepository) {
    this.featureRepository = featureRepository;
  }

  async execute(request: GetFeaturesByRoleRequest): Promise<GetFeaturesByRoleResponse> {
      try {
          if (!request.roleId || request.roleId <= 0) {
              return {
                  success: false,
                  message: 'Valid role ID is required'
              };
          }
          const features = await this.featureRepository.getFeaturesByRoleId(request.roleId);

          return {
              success: true,
              message: 'Features retrieved successfully',
              data: features
          };
      } catch (error) {
          return {
              success: false,
              message: 'Failed to retrieve features'
          };
      }
    }
}