import { DataSource } from "typeorm";
import { SampleEntity } from "../entities/sample-entity";
import 'dotenv/config';
import { UserEntity } from "../entities/user-entity";
import { RoleEntity } from "../entities/role-entity";
import { ActivityLogEntity } from "../entities/activity-log-entity";
import { FeatureEntity } from "../entities/feature-entity";
import { JobProfileEntity } from "../entities/job-profile-entity";
import { DepartmentEntity } from "../entities/department-entity";
import { VacancyEntity } from "../entities/vacancy-entity";
import { CandidateEntity } from "../entities/candidates-entity";
import { ApplicationEntity } from "../entities/application-entity";
import { ApplicationInterviewEntity } from "../entities/application-interview-entity";
import { FeedbackEntity } from "../entities/feedback-entity";
import { InterviewEntity } from "../entities/interview-entity";
import { InterviewProcessEntity } from "../entities/interview-process-entity";
import { InterviewStatusEntity } from "../entities/interview-status-entity";
import { InterviewUserEntity } from "../entities/interview-user-entity";
import { SelectorEntity } from "../entities/selectors-entity";
import { UserFeedbackEntity } from "../entities/user-feedback-entity";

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
    DepartmentEntity,
    VacancyEntity,
    CandidateEntity,
    ApplicationEntity,
    ApplicationInterviewEntity,
    FeedbackEntity,
    InterviewEntity,
    InterviewProcessEntity,
    InterviewStatusEntity,
    InterviewUserEntity,
    SelectorEntity,
    UserFeedbackEntity,
    VacancyEntity
  ],
  migrationsRun: true,
  migrations: ["build/infrastructure/database/migrations/*.js"],
  migrationsTableName: "migrations",
  // Other options like logging, cache...
});
