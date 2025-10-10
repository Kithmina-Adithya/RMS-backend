"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserEntity = void 0;
const typeorm_1 = require("typeorm");
const role_entity_1 = require("./role-entity");
const activity_log_entity_1 = require("./activity-log-entity");
const job_profile_entity_1 = require("./job-profile-entity");
const feature_entity_1 = require("./feature-entity");
const department_entity_1 = require("./department-entity");
const user_feedback_entity_1 = require("./user-feedback-entity");
const selectors_entity_1 = require("./selectors-entity");
const interview_user_entity_1 = require("./interview-user-entity");
const application_entity_1 = require("./application-entity");
let UserEntity = class UserEntity {
};
exports.UserEntity = UserEntity;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ type: "integer" }),
    __metadata("design:type", Number)
], UserEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 100 }),
    __metadata("design:type", String)
], UserEntity.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 150, unique: true }),
    __metadata("design:type", String)
], UserEntity.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 255 }),
    __metadata("design:type", String)
], UserEntity.prototype, "password", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 500, nullable: true }),
    __metadata("design:type", String)
], UserEntity.prototype, "profile_picture_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "boolean", default: true }),
    __metadata("design:type", Boolean)
], UserEntity.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer", nullable: true }),
    __metadata("design:type", Number)
], UserEntity.prototype, "role_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer", nullable: true }),
    __metadata("design:type", Number)
], UserEntity.prototype, "job_profile_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => role_entity_1.RoleEntity, role => role.users),
    (0, typeorm_1.JoinColumn)({ name: "role_id" }),
    __metadata("design:type", role_entity_1.RoleEntity)
], UserEntity.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], UserEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], UserEntity.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => activity_log_entity_1.ActivityLogEntity, (activityLog) => activityLog.userId),
    __metadata("design:type", Array)
], UserEntity.prototype, "activityLogs", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => job_profile_entity_1.JobProfileEntity, jobProfile => jobProfile.users),
    (0, typeorm_1.JoinColumn)({ name: "job_profile_id" }),
    __metadata("design:type", job_profile_entity_1.JobProfileEntity)
], UserEntity.prototype, "jobProfile", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => feature_entity_1.FeatureEntity, feature => feature.users),
    (0, typeorm_1.JoinTable)({
        name: 'feature_user',
        joinColumn: {
            name: 'userId',
            referencedColumnName: 'id'
        },
        inverseJoinColumn: {
            name: 'feature_id',
            referencedColumnName: 'feature_id'
        }
    }),
    __metadata("design:type", Array)
], UserEntity.prototype, "customFeatures", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => department_entity_1.DepartmentEntity, department => department.departmentHead),
    __metadata("design:type", Array)
], UserEntity.prototype, "headedDepartments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => application_entity_1.ApplicationEntity, application => application.selector),
    __metadata("design:type", Array)
], UserEntity.prototype, "selectedApplications", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => interview_user_entity_1.InterviewUserEntity, interviewUser => interviewUser.user),
    __metadata("design:type", Array)
], UserEntity.prototype, "interviewUsers", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => selectors_entity_1.SelectorEntity, selector => selector.user),
    __metadata("design:type", Array)
], UserEntity.prototype, "selectors", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_feedback_entity_1.UserFeedbackEntity, userFeedback => userFeedback.user),
    __metadata("design:type", Array)
], UserEntity.prototype, "userFeedbacks", void 0);
exports.UserEntity = UserEntity = __decorate([
    (0, typeorm_1.Entity)("users")
], UserEntity);
