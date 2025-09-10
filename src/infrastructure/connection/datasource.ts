import { DataSource } from "typeorm";
import { SampleEntity } from "../entities/sample-entity";
import 'dotenv/config';
import { UserEntity } from "../entities/user-entity";
import { RoleEntity } from "../entities/role-entity";
import { ActivityLogEntity } from "../entities/activity-log-entity";
import { FeatureEntity } from "../entities/feature-entity";
import { JobProfileEntity } from "../entities/job-profile-entity";
import { DepartmentEntity } from "../entities/department-entity";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "postgres-db",
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DATABASE_USER || "postgres",
  password: process.env.DATABASE_PASSWORD || "postgre1143",
  database: process.env.DATABASE_NAME || "orel_rms",
  synchronize: false,
  entities: [
    SampleEntity, 
    UserEntity, 
    RoleEntity, 
    ActivityLogEntity,
    FeatureEntity,
    JobProfileEntity,
    DepartmentEntity
  ],
  migrationsRun: true,
  migrations: ["build/infrastructure/database/migrations/*.js"],
  migrationsTableName: "migrations",
  // Other options like logging, cache...
});
