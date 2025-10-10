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
exports.CreateInterviewUserTable1693150000008 = void 0;
const typeorm_1 = require("typeorm");
class CreateInterviewUserTable1693150000008 {
    constructor() {
        this.name = 'CreateInterviewUserTable1693150000008';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "interview_user",
                columns: [
                    {
                        name: "id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment"
                    },
                    {
                        name: "userId",
                        type: "integer"
                    },
                    {
                        name: "interview_id",
                        type: "integer"
                    },
                    {
                        name: "created_at",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP"
                    }
                ]
            }), true);
            yield queryRunner.createForeignKey("interview_user", new typeorm_1.TableForeignKey({
                columnNames: ["userId"],
                referencedColumnNames: ["id"],
                referencedTableName: "users",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_interview_user_user"
            }));
            yield queryRunner.createForeignKey("interview_user", new typeorm_1.TableForeignKey({
                columnNames: ["interview_id"],
                referencedColumnNames: ["interview_id"],
                referencedTableName: "interview",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_interview_user_interview"
            }));
            // Create unique constraint to prevent duplicate entries
            yield queryRunner.query(`
            ALTER TABLE "interview_user" 
            ADD CONSTRAINT "UQ_interview_user" 
            UNIQUE ("userId", "interview_id")
        `);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`ALTER TABLE "interview_user" DROP CONSTRAINT "UQ_interview_user"`);
            yield queryRunner.dropForeignKey("interview_user", "FK_interview_user_interview");
            yield queryRunner.dropForeignKey("interview_user", "FK_interview_user_user");
            yield queryRunner.dropTable("interview_user");
        });
    }
}
exports.CreateInterviewUserTable1693150000008 = CreateInterviewUserTable1693150000008;
