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
exports.InterviewEntity = void 0;
const typeorm_1 = require("typeorm");
const interview_process_entity_1 = require("./interview-process-entity");
const interview_status_entity_1 = require("./interview-status-entity");
const application_interview_entity_1 = require("./application-interview-entity");
const interview_user_entity_1 = require("./interview-user-entity");
const feedback_entity_1 = require("./feedback-entity");
let InterviewEntity = class InterviewEntity {
};
exports.InterviewEntity = InterviewEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], InterviewEntity.prototype, "interview_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], InterviewEntity.prototype, "interview_process_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "date" }),
    __metadata("design:type", Date)
], InterviewEntity.prototype, "date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 50 }),
    __metadata("design:type", String)
], InterviewEntity.prototype, "time_slot", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], InterviewEntity.prototype, "meeting_URL", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], InterviewEntity.prototype, "details", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], InterviewEntity.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], InterviewEntity.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => interview_process_entity_1.InterviewProcessEntity, interviewProcess => interviewProcess.interviews),
    (0, typeorm_1.JoinColumn)({ name: "interview_process_id" }),
    __metadata("design:type", interview_process_entity_1.InterviewProcessEntity)
], InterviewEntity.prototype, "interviewProcess", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => interview_status_entity_1.InterviewStatusEntity, interviewStatus => interviewStatus.interview),
    __metadata("design:type", Array)
], InterviewEntity.prototype, "interviewStatuses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => application_interview_entity_1.ApplicationInterviewEntity, applicationInterview => applicationInterview.interview),
    __metadata("design:type", Array)
], InterviewEntity.prototype, "applicationInterviews", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => interview_user_entity_1.InterviewUserEntity, interviewUser => interviewUser.interview),
    __metadata("design:type", Array)
], InterviewEntity.prototype, "interviewUsers", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => feedback_entity_1.FeedbackEntity, feedback => feedback.interview),
    __metadata("design:type", Array)
], InterviewEntity.prototype, "feedbacks", void 0);
exports.InterviewEntity = InterviewEntity = __decorate([
    (0, typeorm_1.Entity)("interview")
], InterviewEntity);
