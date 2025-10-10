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
exports.CreateSelectorsTable1693150000009 = void 0;
const typeorm_1 = require("typeorm");
class CreateSelectorsTable1693150000009 {
    constructor() {
        this.name = 'CreateSelectorsTable1693150000009';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "selectors",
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
                        name: "vacancy_id",
                        type: "integer"
                    },
                    {
                        name: "created_at",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP"
                    }
                ]
            }), true);
            yield queryRunner.createForeignKey("selectors", new typeorm_1.TableForeignKey({
                columnNames: ["userId"],
                referencedColumnNames: ["id"],
                referencedTableName: "users",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_selectors_user"
            }));
            yield queryRunner.createForeignKey("selectors", new typeorm_1.TableForeignKey({
                columnNames: ["vacancy_id"],
                referencedColumnNames: ["vacancy_id"],
                referencedTableName: "vacancy",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
                name: "FK_selectors_vacancy"
            }));
            // Create unique constraint to prevent duplicate entries
            yield queryRunner.query(`
            ALTER TABLE "selectors" 
            ADD CONSTRAINT "UQ_selectors" 
            UNIQUE ("userId", "vacancy_id")
        `);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`ALTER TABLE "selectors" DROP CONSTRAINT "UQ_selectors"`);
            yield queryRunner.dropForeignKey("selectors", "FK_selectors_vacancy");
            yield queryRunner.dropForeignKey("selectors", "FK_selectors_user");
            yield queryRunner.dropTable("selectors");
        });
    }
}
exports.CreateSelectorsTable1693150000009 = CreateSelectorsTable1693150000009;
