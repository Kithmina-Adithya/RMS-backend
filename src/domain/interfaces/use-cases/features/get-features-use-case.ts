import { 
    GetFeaturesByRoleRequest, 
    GetFeaturesByRoleResponse, 
    GetFeaturesByUserRequest,
    GetFeaturesByUserResponse,
    AssignFeaturesToRoleRequest, 
    AssignFeaturesToRoleResponse,
    AssignFeaturesToUserRequest,
    AssignFeaturesToUserResponse,
    RemoveFeatureFromUserRequest,
    RemoveFeatureFromUserResponse,
    GetAllFeaturesResponse  } from "../../../models/feature";

export interface GetFeaturesUseCase {
    execute(request: GetFeaturesByRoleRequest): Promise<GetFeaturesByRoleResponse>;
}

export interface GetFeaturesByUserUseCase {
    execute(request: GetFeaturesByUserRequest): Promise<GetFeaturesByUserResponse>;
}

export interface AssignFeaturesToRoleUseCase {
    execute(request: AssignFeaturesToRoleRequest): Promise<AssignFeaturesToRoleResponse>;
}

export interface AssignFeaturesToUserUseCase {
    execute(request: AssignFeaturesToUserRequest): Promise<AssignFeaturesToUserResponse>;
}

export interface RemoveFeatureFromUserUseCase {
    execute(request: RemoveFeatureFromUserRequest): Promise<RemoveFeatureFromUserResponse>;
}

export interface GetAllFeaturesUseCase {
    execute(): Promise<GetAllFeaturesResponse>;
}