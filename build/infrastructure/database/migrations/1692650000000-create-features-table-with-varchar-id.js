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
exports.CreateFeaturesTableWithVarcharId1692650000000 = void 0;
const typeorm_1 = require("typeorm");
class CreateFeaturesTableWithVarcharId1692650000000 {
    constructor() {
        this.name = 'CreateFeaturesTableWithVarcharId1692650000000';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            // Create features table with VARCHAR primary key
            yield queryRunner.createTable(new typeorm_1.Table({
                name: 'features',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'varchar',
                        length: '10',
                        isPrimary: true,
                        isNullable: false,
                    },
                    {
                        name: 'feature_name',
                        type: 'varchar',
                        length: '100',
                        isUnique: true,
                        isNullable: false,
                    },
                    {
                        name: 'is_active',
                        type: 'boolean',
                        default: true,
                        isNullable: false,
                    },
                    {
                        name: 'createdAt',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                    {
                        name: 'updatedAt',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        onUpdate: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                ],
            }), true);
            // Insert initial features with string IDs
            yield queryRunner.query(`
            INSERT INTO features (feature_id, feature_name, is_active) VALUES
            ('UM001', 'View User', true),
            ('UM002', 'Add User', true),
            ('UM003', 'Edit User', true),
            ('UM004', 'Active/ deactive User', true),
            ('UM005', 'Customize Features', true),
            ('UM006', 'Reset Password', true),
            ('DM001', 'View Department', true),
            ('SM001', 'Assign features', true),
            ('DM002', 'Add Department', true),
            ('DM003', 'Edit Department', true),
            ('DM004', 'Activate/ Deactivate Department', true),
            ('JP002', 'View Pending Job Profiles', true),
            ('JP003', 'View Active Job Profiles', true),
            ('JP004', 'View Inactive Job Profiles', true),
            ('JP008', 'Active/Reject Pending Job Profiles', true),
            ('JP009', 'Deactivate Job Profile', true),
            ('JP010', 'Activate Job Profile', true),
            ('JP001', 'Add Job Profile', true),
            ('VM003', 'View Upcoming Vacancies', true),
            ('JP006', 'Delete Job profile', true),
            ('JP007', 'Approve/Reject Job profile', true),
            ('JP005', 'Edit Job Profile', true),
            ('VM001', 'View Active Vacancies', true),
            ('VM002', 'View Inactive Vacancies', true),
            ('VM004', 'Add Vacancy', true),
            ('VM005', 'Edit Active vacancy', true),
            ('VM006', 'Close vacancy', true),
            ('VM007', 'Assign Selectors', true),
            ('VM008', 'Edit Upcoming Vacancies', true),
            ('VM009', 'Delete Upcoming Vacancies', true)
        `);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropTable('features');
        });
    }
}
exports.CreateFeaturesTableWithVarcharId1692650000000 = CreateFeaturesTableWithVarcharId1692650000000;
