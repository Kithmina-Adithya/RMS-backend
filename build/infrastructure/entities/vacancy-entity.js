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
exports.VacancyEntity = void 0;
const typeorm_1 = require("typeorm");
const job_profile_entity_1 = require("./job-profile-entity");
const interview_process_entity_1 = require("./interview-process-entity");
const selectors_entity_1 = require("./selectors-entity");
let VacancyEntity = class VacancyEntity {
};
exports.VacancyEntity = VacancyEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], VacancyEntity.prototype, "vacancy_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], VacancyEntity.prototype, "job_profile_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "date" }),
    __metadata("design:type", Date)
], VacancyEntity.prototype, "start_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "date" }),
    __metadata("design:type", Date)
], VacancyEntity.prototype, "end_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], VacancyEntity.prototype, "count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 50, default: "Open" }),
    __metadata("design:type", String)
], VacancyEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], VacancyEntity.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], VacancyEntity.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => job_profile_entity_1.JobProfileEntity, jobProfile => jobProfile.vacancies),
    (0, typeorm_1.JoinColumn)({ name: "job_profile_id" }),
    __metadata("design:type", job_profile_entity_1.JobProfileEntity)
], VacancyEntity.prototype, "jobProfile", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => interview_process_entity_1.InterviewProcessEntity, interviewProcess => interviewProcess.vacancy),
    __metadata("design:type", Array)
], VacancyEntity.prototype, "interviewProcesses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => selectors_entity_1.SelectorEntity, selector => selector.vacancy),
    __metadata("design:type", Array)
], VacancyEntity.prototype, "selectors", void 0);
exports.VacancyEntity = VacancyEntity = __decorate([
    (0, typeorm_1.Entity)("vacancy")
], VacancyEntity);
