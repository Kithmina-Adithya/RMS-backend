export class Feature{
    feature_id: string;
    feature_name: string;
    is_active: boolean;
    createdAt: Date;
    updatedAt: Date;

    constructor(
        feature_id: string,
        feature_name: string,
        is_active: boolean,
        createdAt: Date,
        updatedAt: Date
    ) {
        this.feature_id = feature_id;
        this.feature_name = feature_name;
        this.is_active = is_active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
}

export interface GetFeaturesByRoleRequest {
    roleId: number;
}

export interface GetFeaturesByRoleResponse {
    success: boolean;
    message: string;
    data?: Feature[];
}

export interface AssignFeaturesToRoleRequest {
    roleId: number;
    featureIds: string[];
    performedByUserId: number;
}

export interface AssignFeaturesToRoleResponse {
    success: boolean;
    message: string;
}

export interface GetAllFeaturesResponse {
    success: boolean;
    message: string;
    data?: Feature[]
}

export interface FeatureResponse{
    feature_id: string;
    feature_name: string;
}

// add custom features
export interface GetFeaturesByUserRequest {
    userId: number;
}

export interface GetFeaturesByUserResponse {
    success: boolean;
    message: string;
    data?: Feature[];
}

export interface AssignFeaturesToUserRequest {
    userId: number;
    featureIds: string[];
    performedByUserId: number;
}

export interface AssignFeaturesToUserResponse {
    success: boolean;
    message: string;
}

export interface RemoveFeatureFromUserRequest {
    userId: number;
    featureId: string;
    performedByUserId: number;
}

export interface RemoveFeatureFromUserResponse {
    success: boolean;
    message: string;
}