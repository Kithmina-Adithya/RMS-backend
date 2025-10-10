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
exports.GetAllRoles = void 0;
class GetAllRoles {
    constructor(roleRepository) {
        this.roleRepository = roleRepository;
    }
    execute() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const roles = yield this.roleRepository.getAllRoles();
                // Filter out inactive roles if needed (optional)
                // return roles.filter(role => role.is_active);
                return roles;
            }
            catch (error) {
                throw new Error(`Failed to retrieve roles: ${error}`);
            }
        });
    }
}
exports.GetAllRoles = GetAllRoles;
