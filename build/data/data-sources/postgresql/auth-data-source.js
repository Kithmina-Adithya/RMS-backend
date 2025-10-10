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
exports.AuthDataSourceImpl = void 0;
const user_entity_1 = require("../../../infrastructure/entities/user-entity");
class AuthDataSourceImpl {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    findUserByEmail(email) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const userRepository = this.dataSource.getRepository(user_entity_1.UserEntity);
            const userEntity = yield userRepository.findOne({
                where: { email },
                relations: ['jobProfile'],
                select: ['id', 'name', 'email', 'profile_picture_url', 'password', 'is_active', 'role_id', 'createdAt', 'updatedAt', 'job_profile_id']
            });
            if (!userEntity) {
                return null;
            }
            return {
                id: userEntity.id,
                name: userEntity.name,
                email: userEntity.email,
                profile_picture_url: userEntity.profile_picture_url,
                password: userEntity.password,
                is_active: userEntity.is_active,
                role_id: userEntity.role_id,
                department_id: (_a = userEntity.jobProfile) === null || _a === void 0 ? void 0 : _a.department_id,
                job_profile_id: userEntity.job_profile_id,
                createdAt: userEntity.createdAt,
                updatedAt: userEntity.updatedAt
            };
        });
    }
}
exports.AuthDataSourceImpl = AuthDataSourceImpl;
