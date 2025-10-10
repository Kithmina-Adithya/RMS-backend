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
exports.ApplicationEntity = void 0;
const typeorm_1 = require("typeorm");
const candidates_entity_1 = require("./candidates-entity");
const job_profile_entity_1 = require("./job-profile-entity");
const user_entity_1 = require("./user-entity");
const interview_status_entity_1 = require("./interview-status-entity");
const application_interview_entity_1 = require("./application-interview-entity");
const feedback_entity_1 = require("./feedback-entity");
let ApplicationEntity = class ApplicationEntity {
};
exports.ApplicationEntity = ApplicationEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ApplicationEntity.prototype, "application_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], ApplicationEntity.prototype, "candidate_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], ApplicationEntity.prototype, "knowledge_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], ApplicationEntity.prototype, "skill_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], ApplicationEntity.prototype, "value_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], ApplicationEntity.prototype, "experience_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "decimal", precision: 5, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], ApplicationEntity.prototype, "certification_score", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], ApplicationEntity.prototype, "AI_report_link", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], ApplicationEntity.prototype, "CV_PDF_link", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], ApplicationEntity.prototype, "job_profile_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer", nullable: true }),
    __metadata("design:type", Number)
], ApplicationEntity.prototype, "selector_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 50, default: "Pending" }),
    __metadata("design:type", String)
], ApplicationEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ApplicationEntity.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], ApplicationEntity.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => candidates_entity_1.CandidateEntity, candidate => candidate.applications),
    (0, typeorm_1.JoinColumn)({ name: "candidate_id" }),
    __metadata("design:type", candidates_entity_1.CandidateEntity)
], ApplicationEntity.prototype, "candidate", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => job_profile_entity_1.JobProfileEntity, jobProfile => jobProfile.applications),
    (0, typeorm_1.JoinColumn)({ name: "job_profile_id" }),
    __metadata("design:type", job_profile_entity_1.JobProfileEntity)
], ApplicationEntity.prototype, "jobProfile", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.UserEntity, user => user.selectedApplications),
    (0, typeorm_1.JoinColumn)({ name: "selector_id" }),
    __metadata("design:type", user_entity_1.UserEntity)
], ApplicationEntity.prototype, "selector", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => interview_status_entity_1.InterviewStatusEntity, interviewStatus => interviewStatus.application),
    __metadata("design:type", Array)
], ApplicationEntity.prototype, "interviewStatuses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => application_interview_entity_1.ApplicationInterviewEntity, applicationInterview => applicationInterview.application),
    __metadata("design:type", Array)
], ApplicationEntity.prototype, "applicationInterviews", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => feedback_entity_1.FeedbackEntity, feedback => feedback.application),
    __metadata("design:type", Array)
], ApplicationEntity.prototype, "feedbacks", void 0);
exports.ApplicationEntity = ApplicationEntity = __decorate([
    (0, typeorm_1.Entity)("application")
], ApplicationEntity);
