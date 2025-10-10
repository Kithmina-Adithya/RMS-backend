"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeatureDataSourceImpl = void 0;
const typeorm_1 = require("typeorm");
const feature_1 = require("../../../domain/models/feature");
const feature_entity_1 = require("../../../infrastructure/entities/feature-entity");
const role_entity_1 = require("../../../infrastructure/entities/role-entity");
const datasource_1 = require("../../../infrastructure/connection/datasource");
const user_entity_1 = require("../../../infrastructure/entities/user-entity");
class FeatureDataSourceImpl {
    constructor() {
        this.featureRepository = datasource_1.AppDataSource.getRepository(feature_entity_1.FeatureEntity);
        this.roleRepository = datasource_1.AppDataSource.getRepository(role_entity_1.RoleEntity);
        this.userRepository = datasource_1.AppDataSource.getRepository(user_entity_1.UserEntity);
    }
    getFeaturesByRoleId(roleId) {
        return __awaiter(this, void 0, void 0, function* () {
            const role = yield this.roleRepository.findOne({
                where: { role_id: roleId },
                relations: ['features']
            });
            if (!role) {
                return [];
            }
            return role.features
                .filter(feature => feature.is_active)
                .map(feature => new feature_1.Feature(feature.feature_id, feature.feature_name, feature.is_active, feature.createdAt, feature.updatedAt));
        });
    }
    getFeaturesByUserId(userId) {
        var _a, _b, _c;
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield this.userRepository.findOne({
                where: { id: userId },
                relations: ['customFeatures', 'role', 'role.features']
            });
            if (!user) {
                return [];
            }
            // Get features from role
            const roleFeatures = ((_b = (_a = user.role) === null || _a === void 0 ? void 0 : _a.features) === null || _b === void 0 ? void 0 : _b.filter(feature => feature.is_active)) || [];
            // Get custom features assigned to user
            const customFeatures = ((_c = user.customFeatures) === null || _c === void 0 ? void 0 : _c.filter(feature => feature.is_active)) || [];
            // Combine and remove duplicates
            const allFeatures = [...roleFeatures, ...customFeatures];
            const uniqueFeatures = allFeatures.filter((feature, index, self) => index === self.findIndex(f => f.feature_id === feature.feature_id));
            return uniqueFeatures.map(feature => new feature_1.Feature(feature.feature_id, feature.feature_name, feature.is_active, feature.createdAt, feature.updatedAt));
        });
    }
    getAllFeatures() {
        return __awaiter(this, void 0, void 0, function* () {
            const features = yield this.featureRepository.find({
                where: { is_active: true }
            });
            return features.map(feature => new feature_1.Feature(feature.feature_id, feature.feature_name, feature.is_active, feature.createdAt, feature.updatedAt));
        });
    }
    getFeaturesByIds(featureIds) {
        return __awaiter(this, void 0, void 0, function* () {
            const features = yield this.featureRepository.find({
                where: { feature_id: (0, typeorm_1.In)(featureIds), is_active: true }
            });
            return features.map(feature => new feature_1.Feature(feature.feature_id, feature.feature_name, feature.is_active, feature.createdAt, feature.updatedAt));
        });
    }
    createFeature(feature) {
        return __awaiter(this, void 0, void 0, function* () {
            const newFeature = this.featureRepository.create({
                feature_name: feature.feature_name,
                is_active: feature.is_active
            });
            const savedFeature = yield this.featureRepository.save(newFeature);
            return new feature_1.Feature(savedFeature.feature_id, savedFeature.feature_name, savedFeature.is_active, savedFeature.createdAt, savedFeature.updatedAt);
        });
    }
    assignFeaturesToRole(roleId, featureIds) {
        return __awaiter(this, void 0, void 0, function* () {
            const role = yield this.roleRepository.findOne({
                where: { role_id: roleId },
                relations: ['features']
            });
            if (!role) {
                throw new Error(`Role with id ${roleId} not found`);
            }
            const features = yield this.featureRepository.find({
                where: { feature_id: (0, typeorm_1.In)(featureIds) }
            });
            if (features.length !== featureIds.length) {
                throw new Error('Some features not found');
            }
            role.features = features;
            yield this.roleRepository.save(role);
        });
    }
    assignFeaturesToUser(userId, featureIds) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield this.userRepository.findOne({
                where: { id: userId },
                relations: ['customFeatures']
            });
            if (!user) {
                throw new Error(`User with id ${userId} not found`);
            }
            const features = yield this.featureRepository.find({
                where: { feature_id: (0, typeorm_1.In)(featureIds) }
            });
            if (features.length !== featureIds.length) {
                throw new Error('Some features not found');
            }
            // set custom features replace existing ones
            user.customFeatures = features;
            yield this.userRepository.save(user);
        });
    }
    removeFeatureFromRole(roleId, featureId) {
        return __awaiter(this, void 0, void 0, function* () {
            const role = yield this.roleRepository.findOne({
                where: { role_id: roleId },
                relations: ['features']
            });
            if (!role) {
                throw new Error(`Role with id ${roleId} not found`);
            }
            role.features = role.features.filter(feature => feature.feature_id !== featureId);
            yield this.roleRepository.save(role);
        });
    }
    removeFeatureFromUser(userId, featureId) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield this.userRepository.findOne({
                where: { id: userId },
                relations: ['customFeatures']
            });
            if (!user) {
                throw new Error(`User with id ${userId} not found`);
            }
            user.customFeatures = ((_a = user.customFeatures) === null || _a === void 0 ? void 0 : _a.filter(feature => feature.feature_id !== featureId)) || [];
            yield this.userRepository.save(user);
        });
    }
    findById(featureId) {
        return __awaiter(this, void 0, void 0, function* () {
            const features = yield this.featureRepository.find({
                where: { feature_id: (0, typeorm_1.In)([featureId]) }
            });
            if (!features || features.length === 0) {
                return null;
            }
            return new feature_1.Feature(features[0].feature_id, features[0].feature_name, features[0].is_active, features[0].createdAt, features[0].updatedAt);
        });
    }
}
exports.FeatureDataSourceImpl = FeatureDataSourceImpl;
