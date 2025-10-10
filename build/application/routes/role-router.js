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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const get_all_roles_1 = require("../../domain/use-cases/role_use-cases/get-all-roles");
const role_repository_1 = require("../../domain/interfaces/repositories/role-repository");
const role_data_source_1 = require("../../data/data-sources/postgresql/role-data-source");
const role_entity_1 = require("../../infrastructure/entities/role-entity");
const datasource_1 = require("../../infrastructure/connection/datasource");
const success_codes_1 = __importDefault(require("../../config/success.codes"));
function RoleRouter() {
    const router = express_1.default.Router();
    // Get repository instance
    // Dependency Injection Pattern
    const roleRepository = datasource_1.AppDataSource.getRepository(role_entity_1.RoleEntity);
    const roleDataSource = new role_data_source_1.PostgreSQLRoleDataSource(roleRepository);
    const roleRepositoryImpl = new role_repository_1.RoleRepositoryImpl(roleDataSource);
    // Use cases
    const getAllRolesUseCase = new get_all_roles_1.GetAllRoles(roleRepositoryImpl);
    // GET /api/roles - GET all roles
    router.get("/", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const roles = yield getAllRolesUseCase.execute();
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: roles,
                count: roles.length
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_RETRIVE_DATA
            });
        }
    }));
    // Optional: GET /api/roles/active - Get only active roles
    router.get("/active", (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const allRoles = yield getAllRolesUseCase.execute();
            const activeRoles = allRoles.filter(role => role.is_active);
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: activeRoles,
                count: activeRoles.length
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || success_codes_1.default.FAILD_TO_RETRIVE_DATA
            });
        }
    }));
    return router;
}
exports.default = RoleRouter;
