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
exports.PostgreSQLRoleDataSource = void 0;
class PostgreSQLRoleDataSource {
    constructor(roleRepository) {
        this.roleRepository = roleRepository;
    }
    getAll() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.roleRepository.find({
                order: {
                    role_name: 'ASC'
                }
            });
        });
    }
    getById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const role = yield this.roleRepository.findOne({
                where: { role_id: id }
            });
            return role || null;
        });
    }
    create(role) {
        return __awaiter(this, void 0, void 0, function* () {
            const newRole = this.roleRepository.create(role);
            return yield this.roleRepository.save(newRole);
        });
    }
    update(id, roleData) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.roleRepository.update(id, roleData);
            return yield this.getById(id);
        });
    }
}
exports.PostgreSQLRoleDataSource = PostgreSQLRoleDataSource;
