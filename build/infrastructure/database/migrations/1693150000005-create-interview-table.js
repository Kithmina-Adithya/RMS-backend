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
exports.CreateInterviewTable1693150000005 = void 0;
const typeorm_1 = require("typeorm");
class CreateInterviewTable1693150000005 {
    constructor() {
        this.name = 'CreateInterviewTable1693150000005';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "interview",
                columns: [
                    {
                        name: "interview_id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment"
                    },
                    {
                        name: "interview_process_id",
                        type: "integer"
                    },
                    {
                        name: "date",
                        type: "date"
                    },
                    {
                        name: "time_slot",
                        type: "varchar",
                        length: "50"
                    },
                    {
                        name: "meeting_URL",
                        type: "text",
                        isNullable: true
                    },
                    {
                        name: "details",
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
                    }
                ]
            }), true);
            yield queryRunner.createForeignKey("interview", new typeorm_1.TableForeignKey({
                columnNames: ["interview_process_id"],
                referencedColumnNames: ["interview_process_id"],
                referencedTableName: "interview_process",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_interview_interview_process"
            }));
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropForeignKey("interview", "FK_interview_interview_process");
            yield queryRunner.dropTable("interview");
        });
    }
}
exports.CreateInterviewTable1693150000005 = CreateInterviewTable1693150000005;
