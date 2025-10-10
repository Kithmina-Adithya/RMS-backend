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
exports.CreateApplicationTable1693150000003 = void 0;
const typeorm_1 = require("typeorm");
class CreateApplicationTable1693150000003 {
    constructor() {
        this.name = 'CreateApplicationTable1693150000003';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "application",
                columns: [
                    {
                        name: "application_id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment"
                    },
                    {
                        name: "candidate_id",
                        type: "integer"
                    },
                    {
                        name: "knowledge_score",
                        type: "decimal",
                        precision: 5,
                        scale: 2,
                        isNullable: true
                    },
                    {
                        name: "skill_score",
                        type: "decimal",
                        precision: 5,
                        scale: 2,
                        isNullable: true
                    },
                    {
                        name: "value_score",
                        type: "decimal",
                        precision: 5,
                        scale: 2,
                        isNullable: true
                    },
                    {
                        name: "experience_score",
                        type: "decimal",
                        precision: 5,
                        scale: 2,
                        isNullable: true
                    },
                    {
                        name: "certification_score",
                        type: "decimal",
                        precision: 5,
                        scale: 2,
                        isNullable: true
                    },
                    {
                        name: "AI_report_link",
                        type: "text",
                        isNullable: true
                    },
                    {
                        name: "CV_PDF_link",
                        type: "text",
                        isNullable: true
                    },
                    {
                        name: "job_profile_id",
                        type: "integer"
                    },
                    {
                        name: "selector_id",
                        type: "integer",
                        isNullable: true
                    },
                    {
                        name: "status",
                        type: "varchar",
                        length: "50",
                        default: "'Pending'"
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
                    }
                ]
            }), true);
            yield queryRunner.createForeignKey("application", new typeorm_1.TableForeignKey({
                columnNames: ["candidate_id"],
                referencedColumnNames: ["candidate_id"],
                referencedTableName: "candidates",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_application_candidate"
            }));
            yield queryRunner.createForeignKey("application", new typeorm_1.TableForeignKey({
                columnNames: ["job_profile_id"],
                referencedColumnNames: ["job_profile_id"],
                referencedTableName: "job_profiles",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
                name: "FK_application_job_profile"
            }));
            yield queryRunner.createForeignKey("application", new typeorm_1.TableForeignKey({
                columnNames: ["selector_id"],
                referencedColumnNames: ["id"],
                referencedTableName: "users",
                onDelete: "SET NULL",
                onUpdate: "CASCADE",
                name: "FK_application_selector"
            }));
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropForeignKey("application", "FK_application_selector");
            yield queryRunner.dropForeignKey("application", "FK_application_job_profile");
            yield queryRunner.dropForeignKey("application", "FK_application_candidate");
            yield queryRunner.dropTable("application");
        });
    }
}
exports.CreateApplicationTable1693150000003 = CreateApplicationTable1693150000003;
