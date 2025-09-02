import { Feature } from "../../models/feature";

export interface FeatureRepository {
    getFeaturesByRoleId(roleId: number): Promise<Feature[]>;
    getAllFeatures(): Promise<Feature[]>;
    createFeature(feature: Omit<Feature, 'feature_id' | 'createdAt' | 'updatedAt'>): Promise<Feature>;
    assignFeaturesToRole(roleId: number, featureIds: string[]): Promise<void>;
    removeFeatureFromRole(roleId: number, featureId: string): Promise<void>;
    // need to add the get feature by id
    findById(featureId: string): Promise<Feature | null>;
}