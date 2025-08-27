import { FeatureRepository } from "../interfaces/repositories/feature-repository";
import { Feature } from "../models/feature";
import { FeatureDataSource } from "../../data/interfaces/feature-datasource";

export class FeatureRepositoryImpl implements FeatureRepository {
    private featureDataSource: FeatureDataSource;

    constructor(featureDataSource: FeatureDataSource) {
        this.featureDataSource = featureDataSource;
    }

    async getFeaturesByRoleId(roleId: number): Promise<Feature[]> {
        return await this.featureDataSource.getFeaturesByRoleId(roleId);
    }

    async getAllFeatures(): Promise<Feature[]> {
        return await this.featureDataSource.getAllFeatures();
    }

    async createFeature(feature: Omit<Feature, 'feature_id' | 'createdAt' | 'updatedAt'>): Promise<Feature> {
        return await this.featureDataSource.createFeature(feature);
    }

    async assignFeaturesToRole(roleId: number, featureIds: number[]): Promise<void> {
        return await this.featureDataSource.assignFeaturesToRole(roleId, featureIds);
    }

    async removeFeatureFromRole(roleId: number, featureId: number): Promise<void> {
        return await this.featureDataSource.removeFeatureFromRole(roleId, featureId);
    }
}