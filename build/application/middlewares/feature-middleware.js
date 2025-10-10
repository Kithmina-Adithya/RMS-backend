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
exports.checkFeatureAccess = void 0;
const feature_repository_1 = require("../../domain/repositories/feature-repository");
const feature_data_source_1 = require("../../data/data-sources/postgresql/feature-data-source");
const error_http_status_codes_1 = require("../../config/error.http.status.codes");
const checkFeatureAccess = (requiredFeatureId) => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        try {
            // Get userId from decoded token (set by authenticateToken middleware)
            const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
            if (!userId) {
                res.status(error_http_status_codes_1.ErrorHttpStatusCode.UNAUTHORIZED).json({
                    success: false,
                    message: 'User not authenticated'
                });
                return;
            }
            // Initialize feature repository
            const featureDataSource = new feature_data_source_1.FeatureDataSourceImpl();
            const featureRepository = new feature_repository_1.FeatureRepositoryImpl(featureDataSource);
            // Get user's features
            const userFeatures = yield featureRepository.getFeaturesByUserId(userId);
            // Check if user has the required feature
            const hasAccess = userFeatures.some(feature => feature.feature_id === requiredFeatureId);
            if (!hasAccess) {
                res.status(error_http_status_codes_1.ErrorHttpStatusCode.FORBIDDEN).json({
                    success: false,
                    message: `Access denied. Required feature: ${requiredFeatureId}`
                });
                return;
            }
            // User has access, proceed to next middleware/route handler
            next();
        }
        catch (error) {
            res.status(error_http_status_codes_1.ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error.message || 'Error checking feature access'
            });
        }
    });
};
exports.checkFeatureAccess = checkFeatureAccess;
