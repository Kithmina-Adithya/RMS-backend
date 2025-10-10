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
exports.CreateUserFeedbackTable1693150000011 = void 0;
const typeorm_1 = require("typeorm");
class CreateUserFeedbackTable1693150000011 {
    constructor() {
        this.name = 'CreateUserFeedbackTable1693150000011';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "user_feedback",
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
                        name: "feedback_id",
                        type: "integer"
                    },
                    {
                        name: "general_score",
                        type: "decimal",
                        precision: 5,
                        scale: 2,
                        isNullable: true
                    },
                    {
                        name: "comm_score",
                        type: "decimal",
                        precision: 5,
                        scale: 2,
                        isNullable: true
                    },
                    {
                        name: "comment",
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
            yield queryRunner.createForeignKey("user_feedback", new typeorm_1.TableForeignKey({
                columnNames: ["userId"],
                referencedColumnNames: ["id"],
                referencedTableName: "users",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_user_feedback_user"
            }));
            yield queryRunner.createForeignKey("user_feedback", new typeorm_1.TableForeignKey({
                columnNames: ["feedback_id"],
                referencedColumnNames: ["feedback_id"],
                referencedTableName: "feedback",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_user_feedback_feedback"
            }));
            // Create unique constraint to prevent duplicate entries
            yield queryRunner.query(`
            ALTER TABLE "user_feedback" 
            ADD CONSTRAINT "UQ_user_feedback" 
            UNIQUE ("userId", "feedback_id")
        `);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`ALTER TABLE "user_feedback" DROP CONSTRAINT "UQ_user_feedback"`);
            yield queryRunner.dropForeignKey("user_feedback", "FK_user_feedback_feedback");
            yield queryRunner.dropForeignKey("user_feedback", "FK_user_feedback_user");
            yield queryRunner.dropTable("user_feedback");
        });
    }
}
exports.CreateUserFeedbackTable1693150000011 = CreateUserFeedbackTable1693150000011;
