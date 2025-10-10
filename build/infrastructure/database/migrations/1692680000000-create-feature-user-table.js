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
exports.CreateFeatureUserTable1692680000000 = void 0;
const typeorm_1 = require("typeorm");
class CreateFeatureUserTable1692680000000 {
    constructor() {
        this.name = 'CreateFeatureUserTable1692680000000';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            // Create feature_user junction table
            yield queryRunner.createTable(new typeorm_1.Table({
                name: 'feature_user',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'varchar',
                        length: '10',
                        isPrimary: true,
                        isNullable: false,
                    },
                    {
                        name: 'userId',
                        type: 'integer',
                        isPrimary: true,
                        isNullable: false,
                    },
                    {
                        name: 'assigned_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                ],
            }), true);
            // Add foreign key constraints
            yield queryRunner.createForeignKey('feature_user', new typeorm_1.TableForeignKey({
                columnNames: ['feature_id'],
                referencedColumnNames: ['feature_id'],
                referencedTableName: 'features',
                onDelete: 'CASCADE',
                onUpdate: 'CASCADE',
                name: 'FK_feature_user_feature'
            }));
            yield queryRunner.createForeignKey('feature_user', new typeorm_1.TableForeignKey({
                columnNames: ['userId'],
                referencedColumnNames: ['id'],
                referencedTableName: 'users',
                onDelete: 'CASCADE',
                onUpdate: 'CASCADE',
                name: 'FK_feature_user_user'
            }));
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropForeignKey('feature_user', 'FK_feature_user_feature');
            yield queryRunner.dropForeignKey('feature_user', 'FK_feature_user_user');
            yield queryRunner.dropTable('feature_user');
        });
    }
}
exports.CreateFeatureUserTable1692680000000 = CreateFeatureUserTable1692680000000;
