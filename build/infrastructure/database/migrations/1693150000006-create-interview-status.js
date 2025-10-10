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
exports.CreateInterviewStatusTable1693150000006 = void 0;
const typeorm_1 = require("typeorm");
class CreateInterviewStatusTable1693150000006 {
    constructor() {
        this.name = 'CreateInterviewStatusTable1693150000006';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "interview_status",
                columns: [
                    {
                        name: "interview_status_id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment"
                    },
                    {
                        name: "application_id",
                        type: "integer"
                    },
                    {
                        name: "interview_id",
                        type: "integer"
                    },
                    {
                        name: "status",
                        type: "varchar",
                        length: "50",
                        default: "'Scheduled'"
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
            yield queryRunner.createForeignKey("interview_status", new typeorm_1.TableForeignKey({
                columnNames: ["application_id"],
                referencedColumnNames: ["application_id"],
                referencedTableName: "application",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_interview_status_application"
            }));
            yield queryRunner.createForeignKey("interview_status", new typeorm_1.TableForeignKey({
                columnNames: ["interview_id"],
                referencedColumnNames: ["interview_id"],
                referencedTableName: "interview",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_interview_status_interview"
            }));
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropForeignKey("interview_status", "FK_interview_status_interview");
            yield queryRunner.dropForeignKey("interview_status", "FK_interview_status_application");
            yield queryRunner.dropTable("interview_status");
        });
    }
}
exports.CreateInterviewStatusTable1693150000006 = CreateInterviewStatusTable1693150000006;
