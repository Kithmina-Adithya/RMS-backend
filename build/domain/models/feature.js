"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Feature = void 0;
class Feature {
    constructor(feature_id, feature_name, is_active, createdAt, updatedAt) {
        this.feature_id = feature_id;
        this.feature_name = feature_name;
        this.is_active = is_active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
}
exports.Feature = Feature;
