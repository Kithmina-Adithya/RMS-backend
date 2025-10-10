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
exports.CreateApplicationInterviewTable1693150000007 = void 0;
const typeorm_1 = require("typeorm");
class CreateApplicationInterviewTable1693150000007 {
    constructor() {
        this.name = 'CreateApplicationInterviewTable1693150000007';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "application_interview",
                columns: [
                    {
                        name: "id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment"
                    },
                    {
                        name: "interview_id",
                        type: "integer"
                    },
                    {
                        name: "application_id",
                        type: "integer"
                    },
                    {
                        name: "created_at",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP"
                    }
                ]
            }), true);
            yield queryRunner.createForeignKey("application_interview", new typeorm_1.TableForeignKey({
                columnNames: ["interview_id"],
                referencedColumnNames: ["interview_id"],
                referencedTableName: "interview",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_application_interview_interview"
            }));
            yield queryRunner.createForeignKey("application_interview", new typeorm_1.TableForeignKey({
                columnNames: ["application_id"],
                referencedColumnNames: ["application_id"],
                referencedTableName: "application",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_application_interview_application"
            }));
            // Create unique constraint to prevent duplicate entries
            yield queryRunner.query(`
            ALTER TABLE "application_interview" 
            ADD CONSTRAINT "UQ_application_interview" 
            UNIQUE ("interview_id", "application_id")
        `);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`ALTER TABLE "application_interview" DROP CONSTRAINT "UQ_application_interview"`);
            yield queryRunner.dropForeignKey("application_interview", "FK_application_interview_application");
            yield queryRunner.dropForeignKey("application_interview", "FK_application_interview_interview");
            yield queryRunner.dropTable("application_interview");
        });
    }
}
exports.CreateApplicationInterviewTable1693150000007 = CreateApplicationInterviewTable1693150000007;
