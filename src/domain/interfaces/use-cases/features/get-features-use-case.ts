import { GetFeaturesByRoleRequest, GetFeaturesByRoleResponse, AssignFeaturesToRoleRequest, AssignFeaturesToRoleResponse, GetAllFeaturesResponse } from "../../../models/feature";

export interface GetFeaturesUseCase {
    execute(request: GetFeaturesByRoleRequest): Promise<GetFeaturesByRoleResponse>;
}

export interface AssignFeaturesToRoleUseCase{
    execute(request: AssignFeaturesToRoleRequest): Promise<AssignFeaturesToRoleResponse>;
}

export interface GetAllFeaturesUseCase {
    execute(): Promise<GetAllFeaturesResponse>;
}
