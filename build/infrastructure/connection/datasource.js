"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
const typeorm_1 = require("typeorm");
const sample_entity_1 = require("../entities/sample-entity");
require("dotenv/config");
const user_entity_1 = require("../entities/user-entity");
const role_entity_1 = require("../entities/role-entity");
const activity_log_entity_1 = require("../entities/activity-log-entity");
const feature_entity_1 = require("../entities/feature-entity");
const job_profile_entity_1 = require("../entities/job-profile-entity");
const department_entity_1 = require("../entities/department-entity");
const vacancy_entity_1 = require("../entities/vacancy-entity");
const candidates_entity_1 = require("../entities/candidates-entity");
const application_entity_1 = require("../entities/application-entity");
const application_interview_entity_1 = require("../entities/application-interview-entity");
const feedback_entity_1 = require("../entities/feedback-entity");
const interview_entity_1 = require("../entities/interview-entity");
const interview_process_entity_1 = require("../entities/interview-process-entity");
const interview_status_entity_1 = require("../entities/interview-status-entity");
const interview_user_entity_1 = require("../entities/interview-user-entity");
const selectors_entity_1 = require("../entities/selectors-entity");
const user_feedback_entity_1 = require("../entities/user-feedback-entity");
exports.AppDataSource = new typeorm_1.DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "postgres-db",
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DATABASE_USER || "postgres",
    password: process.env.DATABASE_PASSWORD || "postgre1143",
    database: process.env.DATABASE_NAME || "orel_rms1",
    synchronize: false,
    entities: [
        sample_entity_1.SampleEntity,
        user_entity_1.UserEntity,
        role_entity_1.RoleEntity,
        activity_log_entity_1.ActivityLogEntity,
        feature_entity_1.FeatureEntity,
        job_profile_entity_1.JobProfileEntity,
        department_entity_1.DepartmentEntity,
        vacancy_entity_1.VacancyEntity,
        candidates_entity_1.CandidateEntity,
        application_entity_1.ApplicationEntity,
        application_interview_entity_1.ApplicationInterviewEntity,
        feedback_entity_1.FeedbackEntity,
        interview_entity_1.InterviewEntity,
        interview_process_entity_1.InterviewProcessEntity,
        interview_status_entity_1.InterviewStatusEntity,
        interview_user_entity_1.InterviewUserEntity,
        selectors_entity_1.SelectorEntity,
        user_feedback_entity_1.UserFeedbackEntity,
        vacancy_entity_1.VacancyEntity
    ],
    migrationsRun: true,
    migrations: ["build/infrastructure/database/migrations/*.js"],
    migrationsTableName: "migrations",
    // Other options like logging, cache...
});
