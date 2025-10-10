"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
exports.PostgreSQLUserDataSource = void 0;
const bcrypt = __importStar(require("bcryptjs"));
class PostgreSQLUserDataSource {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    create(userData) {
        var _a, _b, _c, _d, _e, _f, _g;
        return __awaiter(this, void 0, void 0, function* () {
            // Check if user ID already exists
            const existingUser = yield this.userRepository.findOne({
                where: { id: userData.id }
            });
            if (existingUser) {
                throw new Error(`User with ID ${userData.id} already exists`);
            }
            // Hash password before saving
            const saltRounds = 10;
            const hashedPassword = yield bcrypt.hash(userData.password, saltRounds);
            const userEntity = this.userRepository.create({
                id: userData.id,
                name: userData.name,
                email: userData.email,
                password: hashedPassword,
                profile_picture_url: userData.profile_picture_url,
                job_profile_id: userData.job_profile_id,
                is_active: (_a = userData.is_active) !== null && _a !== void 0 ? _a : true,
                role_id: userData.role_id,
            });
            const savedUser = yield this.userRepository.save(userEntity);
            // Add email notification
            // Fetch the created user with relations to get role, job profile, and department names
            const userWithRelations = yield this.userRepository.findOne({
                where: { id: savedUser.id },
                relations: ["role", "jobProfile", "jobProfile.department"]
            });
            return {
                id: savedUser.id,
                name: savedUser.name,
                email: savedUser.email,
                password: savedUser.password,
                profile_picture_url: savedUser.profile_picture_url,
                job_profile_id: savedUser.job_profile_id,
                job_profile_name: (_b = userWithRelations === null || userWithRelations === void 0 ? void 0 : userWithRelations.jobProfile) === null || _b === void 0 ? void 0 : _b.job_profile_title,
                department_id: (_d = (_c = userWithRelations === null || userWithRelations === void 0 ? void 0 : userWithRelations.jobProfile) === null || _c === void 0 ? void 0 : _c.department) === null || _d === void 0 ? void 0 : _d.department_id,
                department_name: (_f = (_e = userWithRelations === null || userWithRelations === void 0 ? void 0 : userWithRelations.jobProfile) === null || _e === void 0 ? void 0 : _e.department) === null || _f === void 0 ? void 0 : _f.department_name,
                is_active: savedUser.is_active,
                role_id: savedUser.role_id,
                role_name: (_g = userWithRelations === null || userWithRelations === void 0 ? void 0 : userWithRelations.role) === null || _g === void 0 ? void 0 : _g.role_name,
            };
        });
    }
    getAll() {
        return __awaiter(this, void 0, void 0, function* () {
            const users = yield this.userRepository.find({
                select: ["id", "name", "email", "profile_picture_url", "is_active", "role_id", "job_profile_id", "createdAt", "updatedAt"],
                relations: ["role", "jobProfile", "jobProfile.department"]
            });
            return users.map(user => {
                var _a, _b, _c, _d, _e, _f;
                return ({
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    password: "",
                    profile_picture_url: user.profile_picture_url,
                    is_active: user.is_active,
                    role_id: user.role_id,
                    role_name: (_a = user.role) === null || _a === void 0 ? void 0 : _a.role_name,
                    job_profile_id: user.job_profile_id,
                    job_profile_name: (_b = user.jobProfile) === null || _b === void 0 ? void 0 : _b.job_profile_title,
                    department_id: (_d = (_c = user.jobProfile) === null || _c === void 0 ? void 0 : _c.department) === null || _d === void 0 ? void 0 : _d.department_id,
                    department_name: (_f = (_e = user.jobProfile) === null || _e === void 0 ? void 0 : _e.department) === null || _f === void 0 ? void 0 : _f.department_name,
                });
            });
        });
    }
    getOne(id) {
        var _a, _b, _c, _d, _e, _f;
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield this.userRepository.findOne({
                where: { id },
                select: ["id", "name", "email", "profile_picture_url", "is_active", "role_id", "job_profile_id", "createdAt", "updatedAt"],
                relations: ["role", "jobProfile", "jobProfile.department"]
            });
            if (!user)
                return null;
            return {
                id: user.id,
                name: user.name,
                email: user.email,
                password: "",
                profile_picture_url: user.profile_picture_url,
                is_active: user.is_active,
                role_id: user.role_id,
                role_name: (_a = user.role) === null || _a === void 0 ? void 0 : _a.role_name,
                job_profile_id: user.job_profile_id,
                job_profile_name: (_b = user.jobProfile) === null || _b === void 0 ? void 0 : _b.job_profile_title,
                department_id: (_d = (_c = user.jobProfile) === null || _c === void 0 ? void 0 : _c.department) === null || _d === void 0 ? void 0 : _d.department_id,
                department_name: (_f = (_e = user.jobProfile) === null || _e === void 0 ? void 0 : _e.department) === null || _f === void 0 ? void 0 : _f.department_name,
            };
        });
    }
    deleteOne(id) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield this.userRepository.delete({ id });
            return ((_a = result.affected) !== null && _a !== void 0 ? _a : 0) > 0;
        });
    }
    update(id, userData) {
        var _a, _b, _c, _d, _e, _f;
        return __awaiter(this, void 0, void 0, function* () {
            // Check if user exists
            const existingUser = yield this.userRepository.findOne({
                where: { id }
            });
            if (!existingUser) {
                throw new Error(`User with ID ${id} not found`);
            }
            // Prepare update data
            const updateData = {};
            if (userData.name !== undefined)
                updateData.name = userData.name;
            if (userData.email !== undefined)
                updateData.email = userData.email;
            if (userData.profile_picture_url !== undefined)
                updateData.profile_picture_url = userData.profile_picture_url;
            if (userData.is_active !== undefined)
                updateData.is_active = userData.is_active;
            if (userData.role_id !== undefined)
                updateData.role_id = userData.role_id;
            if (userData.job_profile_id !== undefined)
                updateData.job_profile_id = userData.job_profile_id;
            // Hash password if it's being updated
            if (userData.password !== undefined) {
                const saltRounds = 10;
                updateData.password = yield bcrypt.hash(userData.password, saltRounds);
            }
            // Update the user
            yield this.userRepository.update(id, updateData);
            // Fetch and return the updated user
            const updatedUser = yield this.userRepository.findOne({
                where: { id },
                relations: ["role", "jobProfile", "jobProfile.department"]
            });
            if (!updatedUser) {
                throw new Error(`Failed to retrieve updated user with ID ${id}`);
            }
            return {
                id: updatedUser.id,
                name: updatedUser.name,
                email: updatedUser.email,
                password: updatedUser.password,
                profile_picture_url: updatedUser.profile_picture_url,
                is_active: updatedUser.is_active,
                role_id: updatedUser.role_id,
                role_name: (_a = updatedUser.role) === null || _a === void 0 ? void 0 : _a.role_name,
                job_profile_id: updatedUser.job_profile_id,
                job_profile_name: (_b = updatedUser.jobProfile) === null || _b === void 0 ? void 0 : _b.job_profile_title,
                department_id: (_d = (_c = updatedUser.jobProfile) === null || _c === void 0 ? void 0 : _c.department) === null || _d === void 0 ? void 0 : _d.department_id,
                department_name: (_f = (_e = updatedUser.jobProfile) === null || _e === void 0 ? void 0 : _e.department) === null || _f === void 0 ? void 0 : _f.department_name,
            };
        });
    }
    existsById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const count = yield this.userRepository.count({ where: { id } });
            return count > 0;
        });
    }
    existsByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            const count = yield this.userRepository.count({ where: { email } });
            return count > 0;
        });
    }
    updateProfilePicture(id, profilePictureUrl) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield this.userRepository.update(id, {
                profile_picture_url: profilePictureUrl
            });
            return ((_a = result.affected) !== null && _a !== void 0 ? _a : 0) > 0;
        });
    }
    findByJobProfileId(jobProfileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const users = yield this.userRepository.find({
                where: { job_profile_id: jobProfileId },
                select: ["id", "name", "email", "is_active", "role_id", "job_profile_id", "createdAt", "updatedAt"],
                relations: ["users"]
            });
            return users;
        });
    }
}
exports.PostgreSQLUserDataSource = PostgreSQLUserDataSource;
