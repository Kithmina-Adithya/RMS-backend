"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
exports.CreateUsersTable1692640000000 = void 0;
const typeorm_1 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
class CreateUsersTable1692640000000 {
    constructor() {
        this.name = 'CreateUsersTable1692640000000';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.createTable(new typeorm_1.Table({
                name: "users",
                columns: [
                    {
                        name: "id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "name",
                        type: "varchar",
                        length: "100",
                        isNullable: false,
                    },
                    {
                        name: "email",
                        type: "varchar",
                        length: "150",
                        isUnique: true,
                        isNullable: false,
                    },
                    {
                        name: "password",
                        type: "varchar",
                        length: "255",
                        isNullable: false,
                    },
                    {
                        name: "profile_picture_url",
                        type: "varchar",
                        length: "500",
                        isNullable: true,
                    },
                    {
                        name: "is_active",
                        type: "boolean",
                        default: true,
                        isNullable: false,
                    },
                    {
                        name: "role_id",
                        type: "integer",
                        isNullable: true,
                    },
                    {
                        name: "job_profile_id",
                        type: "integer",
                        isNullable: true
                    },
                    {
                        name: "createdAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        isNullable: false,
                    },
                    {
                        name: "updatedAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        onUpdate: "CURRENT_TIMESTAMP",
                        isNullable: false,
                    },
                ],
            }), true);
            // Add foreign key to roles
            yield queryRunner.createForeignKey("users", new typeorm_1.TableForeignKey({
                columnNames: ["role_id"],
                referencedColumnNames: ["role_id"],
                referencedTableName: "roles",
                onDelete: "SET NULL",
                onUpdate: "CASCADE",
                name: "FK_users_role"
            }));
            // Add foreign key to job_profiles
            yield queryRunner.createForeignKey("users", new typeorm_1.TableForeignKey({
                columnNames: ["job_profile_id"],
                referencedColumnNames: ["job_profile_id"],
                referencedTableName: "job_profiles",
                onDelete: "SET NULL",
                onUpdate: "CASCADE",
                name: "FK_users_job_profile"
            }));
            // Insert admin user with hashed password
            const hashedPassword = yield bcrypt.hash('samoda123', 10);
            yield queryRunner.query(`
            INSERT INTO users (
                name,
                email,
                password,
                profile_picture_url,
                is_active,
                role_id,
                job_profile_id
            ) VALUES (
                'Samoda Wijesooriya',
                'samodawijesooriya@gmail.com',
                '${hashedPassword}',
                NULL,
                true,
                1,
                NULL
            )
        `);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            // Delete admin user first
            yield queryRunner.query(`
            DELETE FROM users 
            WHERE email = 'samodawijesooriya@gmail.com'
        `);
            yield queryRunner.dropForeignKey("users", "FK_users_role");
            yield queryRunner.dropForeignKey("users", "FK_users_job_profile");
            yield queryRunner.dropTable("users");
        });
    }
}
exports.CreateUsersTable1692640000000 = CreateUsersTable1692640000000;
