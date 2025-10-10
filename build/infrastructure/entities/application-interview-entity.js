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
exports.ApplicationInterviewEntity = void 0;
const typeorm_1 = require("typeorm");
const interview_entity_1 = require("./interview-entity");
const application_entity_1 = require("./application-entity");
let ApplicationInterviewEntity = class ApplicationInterviewEntity {
};
exports.ApplicationInterviewEntity = ApplicationInterviewEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ApplicationInterviewEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], ApplicationInterviewEntity.prototype, "interview_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], ApplicationInterviewEntity.prototype, "application_id", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ApplicationInterviewEntity.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => interview_entity_1.InterviewEntity, interview => interview.applicationInterviews),
    (0, typeorm_1.JoinColumn)({ name: "interview_id" }),
    __metadata("design:type", interview_entity_1.InterviewEntity)
], ApplicationInterviewEntity.prototype, "interview", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => application_entity_1.ApplicationEntity, application => application.applicationInterviews),
    (0, typeorm_1.JoinColumn)({ name: "application_id" }),
    __metadata("design:type", application_entity_1.ApplicationEntity)
], ApplicationInterviewEntity.prototype, "application", void 0);
exports.ApplicationInterviewEntity = ApplicationInterviewEntity = __decorate([
    (0, typeorm_1.Entity)("application_interview")
], ApplicationInterviewEntity);
