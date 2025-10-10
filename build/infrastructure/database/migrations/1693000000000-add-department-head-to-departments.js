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
exports.AddDepartmentHeadToDepartments1693000000000 = void 0;
const typeorm_1 = require("typeorm");
class AddDepartmentHeadToDepartments1693000000000 {
    constructor() {
        this.name = 'AddDepartmentHeadToDepartments1693000000000';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            // Add department_head_id column
            yield queryRunner.addColumn("departments", new typeorm_1.TableColumn({
                name: "department_head_id",
                type: "integer",
                isNullable: true
            }));
            // Add foreign key constraint
            yield queryRunner.createForeignKey("departments", new typeorm_1.TableForeignKey({
                columnNames: ["department_head_id"],
                referencedColumnNames: ["id"],
                referencedTableName: "users",
                onDelete: "SET NULL",
                onUpdate: "CASCADE",
                name: "FK_departments_head_user"
            }));
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            // Drop foreign key first
            yield queryRunner.dropForeignKey("departments", "FK_departments_head_user");
            // Drop the column
            yield queryRunner.dropColumn("departments", "department_head_id");
        });
    }
}
exports.AddDepartmentHeadToDepartments1693000000000 = AddDepartmentHeadToDepartments1693000000000;
