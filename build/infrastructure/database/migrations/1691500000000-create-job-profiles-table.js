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
exports.CreateJobProfilesTable1691500000000 = void 0;
const typeorm_1 = require("typeorm");
class CreateJobProfilesTable1691500000000 {
    constructor() {
        this.name = 'CreateJobProfilesTable1691500000000';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "job_profiles",
                columns: [
                    {
                        name: "job_profile_id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment"
                    },
                    {
                        name: "job_profile_title",
                        type: "varchar",
                        length: "150"
                    },
                    {
                        name: "department_id",
                        type: "integer"
                    },
                    {
                        name: "skills",
                        type: "text",
                        isNullable: true
                    },
                    {
                        name: "values",
                        type: "text",
                        isNullable: true
                    },
                    {
                        name: "knowledge",
                        type: "text",
                        isNullable: true
                    },
                    {
                        name: "experience",
                        type: "text",
                        isNullable: true
                    },
                    {
                        name: "created_at",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP"
                    },
                    {
                        name: "updated_at",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        onUpdate: "CURRENT_TIMESTAMP"
                    },
                    {
                        name: "carder_amount",
                        type: "integer",
                        isNullable: true
                    },
                    {
                        name: "reporting_job_id",
                        type: "integer",
                        isNullable: true
                    },
                    {
                        name: "status",
                        type: "varchar",
                        length: "20",
                        default: "'Draft'"
                    },
                    {
                        name: "rejection_reason",
                        type: "text",
                        isNullable: true
                    },
                    {
                        name: "certifications",
                        type: "text",
                        isNullable: true
                    }
                ]
            }), true);
            // Add foreign key to departments
            yield queryRunner.createForeignKey("job_profiles", new typeorm_1.TableForeignKey({
                columnNames: ["department_id"],
                referencedColumnNames: ["department_id"],
                referencedTableName: "departments",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
                name: "FK_job_profiles_department"
            }));
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropForeignKey("job_profiles", "FK_job_profiles_department");
            yield queryRunner.dropTable("job_profiles");
        });
    }
}
exports.CreateJobProfilesTable1691500000000 = CreateJobProfilesTable1691500000000;
