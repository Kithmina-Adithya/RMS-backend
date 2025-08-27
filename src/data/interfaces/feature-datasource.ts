import { Feature } from "../../domain/models/feature";

export interface FeatureDataSource{
    getFeaturesByRoleId(roleId: number): Promise<Feature[]>;
    getAllFeatures(): Promise<Feature[]>;
    createFeature(feature: Omit<Feature, 'feature_id' | 'createdAt' | 'updatedAt'>): Promise<Feature>;
    assignFeaturesToRole(roleId: number, featureIds: number[]): Promise<void>;
    removeFeatureFromRole(roleId: number, featureId: number): Promise<void>;
}