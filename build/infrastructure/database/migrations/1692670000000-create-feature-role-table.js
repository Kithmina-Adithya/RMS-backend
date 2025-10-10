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
exports.CreateFeatureRoleTable1692670000000 = void 0;
const typeorm_1 = require("typeorm");
class CreateFeatureRoleTable1692670000000 {
    constructor() {
        this.name = 'CreateFeatureRoleTable1692670000000';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            // Create feature_role junction table
            yield queryRunner.createTable(new typeorm_1.Table({
                name: 'feature_role',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'varchar',
                        length: '10',
                        isPrimary: true,
                        isNullable: false,
                    },
                    {
                        name: 'role_id',
                        type: 'integer',
                        isPrimary: true,
                        isNullable: false,
                    },
                ],
            }), true);
            // Add foreign key constraints
            yield queryRunner.createForeignKey('feature_role', new typeorm_1.TableForeignKey({
                columnNames: ['feature_id'],
                referencedColumnNames: ['feature_id'],
                referencedTableName: 'features',
                onDelete: 'CASCADE',
                onUpdate: 'CASCADE',
                name: 'FK_feature_role_feature'
            }));
            yield queryRunner.createForeignKey('feature_role', new typeorm_1.TableForeignKey({
                columnNames: ['role_id'],
                referencedColumnNames: ['role_id'],
                referencedTableName: 'roles',
                onDelete: 'CASCADE',
                onUpdate: 'CASCADE',
                name: 'FK_feature_role_role'
            }));
            // add the initial data
            yield queryRunner.query(`
            INSERT INTO feature_role (feature_id, role_id) VALUES 
            ('UM001', 1),
            ('UM002', 1),
            ('UM003', 1),
            ('UM004', 1),
            ('UM005', 1),
            ('UM006', 1),
            ('DM001', 1),
            ('DM002', 1),
            ('DM003', 1),
            ('DM004', 1),
            ('SM001', 1),
            ('JP001', 1),
            ('JP002', 1),
            ('JP003', 1),
            ('JP004', 1),
            ('JP005', 1),
            ('JP006', 1),
            ('JP007', 1),
            ('JP008', 1),
            ('JP009', 1),
            ('JP010', 1),
            ('VM001', 1),
            ('VM002', 1),
            ('VM003', 1),
            ('VM004', 1),
            ('VM005', 1),
            ('VM006', 1),
            ('VM007', 1),
            ('VM008', 1),
            ('VM009', 1)
        `);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropForeignKey('feature_role', 'FK_feature_role_feature');
            yield queryRunner.dropForeignKey('feature_role', 'FK_feature_role_role');
            yield queryRunner.dropTable('feature_role');
        });
    }
}
exports.CreateFeatureRoleTable1692670000000 = CreateFeatureRoleTable1692670000000;
