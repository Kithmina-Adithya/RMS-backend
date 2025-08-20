"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
const typeorm_1 = require("typeorm");
const sample_entity_1 = require("../entities/sample-entity");
require("dotenv/config");
exports.AppDataSource = new typeorm_1.DataSource({
    type: "mysql",
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    username: process.env.DATABASE_USER || "root",
    password: process.env.DATABASE_PASSWORD || "",
    database: process.env.DATABASE_NAME || "node_core_db",
    synchronize: false,
    entities: [sample_entity_1.SampleEntity],
    migrationsRun: true,
    migrations: ["src/infrastructure/database/migrations/*.ts"],
    migrationsTableName: "migrations",
    // Other options like logging, cache...
});
