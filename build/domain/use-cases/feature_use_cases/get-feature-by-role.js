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
exports.GetFeaturesByRole = void 0;
class GetFeaturesByRole {
    constructor(featureRepository) {
        this.featureRepository = featureRepository;
    }
    execute(request) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!request.roleId || request.roleId <= 0) {
                    return {
                        success: false,
                        message: 'Valid role ID is required'
                    };
                }
                const features = yield this.featureRepository.getFeaturesByRoleId(request.roleId);
                return {
                    success: true,
                    message: 'Features retrieved successfully',
                    data: features
                };
            }
            catch (error) {
                return {
                    success: false,
                    message: 'Failed to retrieve features'
                };
            }
        });
    }
}
exports.GetFeaturesByRole = GetFeaturesByRole;
