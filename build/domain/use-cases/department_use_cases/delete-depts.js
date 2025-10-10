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
exports.DeleteDepartment = void 0;
class DeleteDepartment {
    constructor(departmentRepository) {
        this.departmentRepository = departmentRepository;
    }
    execute(department_id) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!department_id || department_id <= 0) {
                throw new Error("Invalid department ID");
            }
            const department = yield this.departmentRepository.findById(department_id);
            if (!department) {
                throw new Error("Department not found");
            }
            const deleted = yield this.departmentRepository.delete(department_id);
            return deleted;
        });
    }
}
exports.DeleteDepartment = DeleteDepartment;
