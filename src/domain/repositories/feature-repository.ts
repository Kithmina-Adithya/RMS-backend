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

    async getFeaturesByUserId(userId: number): Promise<Feature[]> {
        return await this.featureDataSource.getFeaturesByUserId(userId);
    }

    async getAllFeatures(): Promise<Feature[]> {
        return await this.featureDataSource.getAllFeatures();
    }

    async getFeaturesByIds(featureIds: string[]): Promise<Feature[]> {
        return await this.featureDataSource.getFeaturesByIds(featureIds);
    }

    async createFeature(feature: Omit<Feature, 'feature_id' | 'createdAt' | 'updatedAt'>): Promise<Feature> {
        return await this.featureDataSource.createFeature(feature);
    }

    async assignFeaturesToRole(roleId: number, featureIds: string[]): Promise<void> {
        return await this.featureDataSource.assignFeaturesToRole(roleId, featureIds);
    }

    async assignFeaturesToUser(userId: number, featureIds: string[]): Promise<void> {
        return await this.featureDataSource.assignFeaturesToUser(userId, featureIds);
    }

    async removeFeatureFromRole(roleId: number, featureId: string): Promise<void> {
        return await this.featureDataSource.removeFeatureFromRole(roleId, featureId);
    }

    async removeFeatureFromUser(userId: number, featureId: string): Promise<void> {
        return await this.featureDataSource.removeFeatureFromUser(userId, featureId);
    }

    async findById(featureId: string): Promise<Feature | null> {
        return await this.featureDataSource.findById(featureId);
    }
}