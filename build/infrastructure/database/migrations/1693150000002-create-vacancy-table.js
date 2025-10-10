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
exports.CreateVacancyTable1693150000002 = void 0;
const typeorm_1 = require("typeorm");
class CreateVacancyTable1693150000002 {
    constructor() {
        this.name = 'CreateVacancyTable1693150000002';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "vacancy",
                columns: [
                    {
                        name: "vacancy_id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment"
                    },
                    {
                        name: "job_profile_id",
                        type: "integer"
                    },
                    {
                        name: "start_date",
                        type: "date"
                    },
                    {
                        name: "end_date",
                        type: "date"
                    },
                    {
                        name: "count",
                        type: "integer"
                    },
                    {
                        name: "status",
                        type: "varchar",
                        length: "50",
                        default: "'Open'"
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
            yield queryRunner.createForeignKey("vacancy", new typeorm_1.TableForeignKey({
                columnNames: ["job_profile_id"],
                referencedColumnNames: ["job_profile_id"],
                referencedTableName: "job_profiles",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
                name: "FK_vacancy_job_profile"
            }));
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropForeignKey("vacancy", "FK_vacancy_job_profile");
            yield queryRunner.dropTable("vacancy");
        });
    }
}
exports.CreateVacancyTable1693150000002 = CreateVacancyTable1693150000002;
