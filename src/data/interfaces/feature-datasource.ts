import { Feature } from "../../domain/models/feature";

export interface FeatureDataSource{
    getFeaturesByRoleId(roleId: number): Promise<Feature[]>;
    getFeaturesByUserId(userId: number): Promise<Feature[]>;
    getAllFeatures(): Promise<Feature[]>;
    getFeaturesByIds(featureIds: string[]): Promise<Feature[]>;
    findById(featureId: string): Promise<Feature | null>;

    createFeature(feature: Omit<Feature, 'feature_id' | 'createdAt' | 'updatedAt'>): Promise<Feature>;

    assignFeaturesToRole(roleId: number, featureIds: string[]): Promise<void>;
    assignFeaturesToUser(userId: number, featureIds: string[]): Promise<void>;

    removeFeatureFromRole(roleId: number, featureId: string): Promise<void>;
    removeFeatureFromUser(userId: number, featureId: string): Promise<void>;
}