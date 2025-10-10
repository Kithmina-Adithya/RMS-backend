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
exports.DepartmentRepositoryImpl = void 0;
class DepartmentRepositoryImpl {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    findAll() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.dataSource.findAll();
        });
    }
    findById(department_id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.dataSource.findById(department_id);
        });
    }
    update(department_id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.dataSource.update(department_id, data);
        });
    }
    delete(department_id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.dataSource.delete(department_id);
        });
    }
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.dataSource.create(data);
        });
    }
    findAllWithCounts() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.dataSource.findAllWithCounts();
        });
    }
    findByDepartmentHeadId(department_head_id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.dataSource.findByDepartmentHeadId(department_head_id);
        });
    }
    findByName(department_name) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.dataSource.findByName(department_name);
        });
    }
    findActiveDepartments() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.dataSource.findActiveDepartments();
        });
    }
}
exports.DepartmentRepositoryImpl = DepartmentRepositoryImpl;
