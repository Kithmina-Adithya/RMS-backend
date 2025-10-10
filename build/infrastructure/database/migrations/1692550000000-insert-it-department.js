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
exports.InsertItDepartment1692550000000 = void 0;
class InsertItDepartment1692550000000 {
    constructor() {
        this.name = 'InsertItDepartment1692550000000';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            // Insert Information Technology department
            yield queryRunner.query(`
            INSERT INTO departments (department_name, is_active, created_at, updated_at) 
            VALUES ('Information Technology', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            // Remove the inserted departments
            yield queryRunner.query(`
            DELETE FROM departments 
            WHERE department_name IN (
                'Information Technology'
            )
        `);
        });
    }
}
exports.InsertItDepartment1692550000000 = InsertItDepartment1692550000000;
