import { Repository } from "typeorm";
import { In } from 'typeorm';
import { FeatureDataSource } from "../../interfaces/feature-datasource";
import { Feature } from "../../../domain/models/feature";
import { FeatureEntity } from "../../../infrastructure/entities/feature-entity";
import { RoleEntity } from "../../../infrastructure/entities/role-entity";
import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { UserEntity } from "../../../infrastructure/entities/user-entity";  

export class FeatureDataSourceImpl implements FeatureDataSource {
    private featureRepository: Repository<FeatureEntity>;
    private roleRepository: Repository<RoleEntity>;
    private userRepository: Repository<UserEntity>;

    constructor(){
        this.featureRepository = AppDataSource.getRepository(FeatureEntity);
        this.roleRepository = AppDataSource.getRepository(RoleEntity);
        this.userRepository = AppDataSource.getRepository(UserEntity);
    }

    async getFeaturesByRoleId(roleId: number): Promise<Feature[]> {
        const role = await this.roleRepository.findOne({
            where: { role_id: roleId },
            relations: ['features']
        });

        if (!role) {
            return [];
        }

        return role.features
            .filter(feature => feature.is_active)
            .map(feature => new Feature(
                feature.feature_id,
                feature.feature_name,
                feature.is_active,
                feature.createdAt,
                feature.updatedAt
            ));
    }

    async getFeaturesByUserId(userId: number): Promise<Feature[]> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['customFeatures', 'role', 'role.features']
        });

        if (!user) {
            return [];
        }

        // Get features from role
        const roleFeatures = user.role?.features?.filter(feature => feature.is_active) || [];
        
        // Get custom features assigned to user
        const customFeatures = user.customFeatures?.filter(feature => feature.is_active) || [];

        // Combine and remove duplicates
        const allFeatures = [...roleFeatures, ...customFeatures];
        const uniqueFeatures = allFeatures.filter((feature, index, self) => 
            index === self.findIndex(f => f.feature_id === feature.feature_id)
        );

        return uniqueFeatures.map(feature => new Feature(
            feature.feature_id,
            feature.feature_name,
            feature.is_active,
            feature.createdAt,
            feature.updatedAt
        ));
    }

    async getAllFeatures(): Promise<Feature[]> {
        const features = await this.featureRepository.find({
            where: { is_active: true }
        });

        return features.map(feature => new Feature(
            feature.feature_id,
            feature.feature_name,
            feature.is_active,
            feature.createdAt,
            feature.updatedAt
        ));
    }

    async createFeature(feature: Omit<Feature, 'feature_id' | 'createdAt' | 'updatedAt'>): Promise<Feature> {
        const newFeature = this.featureRepository.create({
            feature_name: feature.feature_name,
            is_active: feature.is_active
        });

        const savedFeature = await this.featureRepository.save(newFeature);

        return new Feature(
            savedFeature.feature_id,
            savedFeature.feature_name,
            savedFeature.is_active,
            savedFeature.createdAt,
            savedFeature.updatedAt
        );
    }

    async assignFeaturesToRole(roleId: number, featureIds: string[]): Promise<void> {
        const role = await this.roleRepository.findOne({
            where: { role_id: roleId },
            relations: ['features']
        });

        if (!role) {
            throw new Error(`Role with id ${roleId} not found`);
        }
        
        const features = await this.featureRepository.find({
            where: { feature_id: In(featureIds) }
        });
        
        if (features.length !== featureIds.length) {
            throw new Error('Some features not found');
        }

        // Add new features to existing ones (avoid duplicates)
        const existingFeatureIds = role.features.map(f => f.feature_id);
        const newFeatures = features.filter(f => !existingFeatureIds.includes(f.feature_id));
        
        role.features = [...role.features, ...newFeatures];
        await this.roleRepository.save(role);
    }

    async assignFeaturesToUser(userId: number, featureIds: string[]): Promise<void> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['customFeatures']
        });

        if (!user) {
            throw new Error(`User with id ${userId} not found`);
        }
        
        const features = await this.featureRepository.find({
            where: { feature_id: In(featureIds) }
        });
        
        if (features.length !== featureIds.length) {
            throw new Error('Some features not found');
        }

        // Add new features to existing ones (avoid duplicates)
        const existingFeatureIds = user.customFeatures?.map(f => f.feature_id) || [];
        const newFeatures = features.filter(f => !existingFeatureIds.includes(f.feature_id));
        
        user.customFeatures = [...(user.customFeatures || []), ...newFeatures];
        await this.userRepository.save(user);
    }

    async removeFeatureFromRole(roleId: number, featureId: string): Promise<void> {
        const role = await this.roleRepository.findOne({
            where: { role_id: roleId },
            relations: ['features']
        });

        if (!role) {
            throw new Error(`Role with id ${roleId} not found`);
        }

        role.features = role.features.filter(feature => feature.feature_id !== featureId);
        await this.roleRepository.save(role);
    }

    async removeFeatureFromUser(userId: number, featureId: string): Promise<void> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['customFeatures']
        });

        if (!user) {
            throw new Error(`User with id ${userId} not found`);
        }

        user.customFeatures = user.customFeatures?.filter(feature => feature.feature_id !== featureId) || [];
        await this.userRepository.save(user);
    }

    async findById(featureId: string): Promise<Feature | null> {
        const features = await this.featureRepository.find({
            where: { feature_id: In([featureId]) }
        });

        if (!features || features.length === 0) {
            return null;
        }

        return new Feature(
            features[0].feature_id,
            features[0].feature_name,
            features[0].is_active,
            features[0].createdAt,
            features[0].updatedAt
        );
    }
}