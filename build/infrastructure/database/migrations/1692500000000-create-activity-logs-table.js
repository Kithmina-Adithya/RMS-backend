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
exports.CreateActivityLogsTable1692645000000 = void 0;
const typeorm_1 = require("typeorm");
class CreateActivityLogsTable1692645000000 {
    constructor() {
        this.name = 'CreateActivityLogsTable1692645000000';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: 'activitylogs',
                columns: [
                    {
                        name: 'loggedId',
                        type: 'integer',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'userId',
                        type: 'integer',
                        isNullable: false,
                    },
                    {
                        name: 'action',
                        type: 'varchar',
                        length: '255',
                        isNullable: false,
                    },
                    {
                        name: 'timestamp',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                ],
            }), true);
            // Create foreign key constraint
            yield queryRunner.createForeignKey('activitylogs', new typeorm_1.TableForeignKey({
                columnNames: ['userId'],
                referencedColumnNames: ['id'],
                referencedTableName: 'users',
                onDelete: 'CASCADE',
                onUpdate: 'CASCADE',
                name: 'FK_activity_logs_user',
            }));
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropForeignKey('activitylogs', 'FK_activity_logs_user');
            yield queryRunner.dropIndex('activitylogs', 'IDX_ACTIVITY_LOGS_USER_ID');
            yield queryRunner.dropIndex('activitylogs', 'IDX_ACTIVITY_LOGS_ACTION');
            yield queryRunner.dropTable('activitylogs');
        });
    }
}
exports.CreateActivityLogsTable1692645000000 = CreateActivityLogsTable1692645000000;
