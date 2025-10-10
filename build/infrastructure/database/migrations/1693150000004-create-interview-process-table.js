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
exports.CreateInterviewProcessTable1693150000004 = void 0;
const typeorm_1 = require("typeorm");
class CreateInterviewProcessTable1693150000004 {
    constructor() {
        this.name = 'CreateInterviewProcessTable1693150000004';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "interview_process",
                columns: [
                    {
                        name: "interview_process_id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment"
                    },
                    {
                        name: "name",
                        type: "varchar",
                        length: "255"
                    },
                    {
                        name: "vacancy_id",
                        type: "integer"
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
            yield queryRunner.createForeignKey("interview_process", new typeorm_1.TableForeignKey({
                columnNames: ["vacancy_id"],
                referencedColumnNames: ["vacancy_id"],
                referencedTableName: "vacancy",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_interview_process_vacancy"
            }));
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropForeignKey("interview_process", "FK_interview_process_vacancy");
            yield queryRunner.dropTable("interview_process");
        });
    }
}
exports.CreateInterviewProcessTable1693150000004 = CreateInterviewProcessTable1693150000004;
