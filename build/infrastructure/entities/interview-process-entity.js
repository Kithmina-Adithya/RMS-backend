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
exports.InterviewProcessEntity = void 0;
const typeorm_1 = require("typeorm");
const vacancy_entity_1 = require("./vacancy-entity");
const interview_entity_1 = require("./interview-entity");
let InterviewProcessEntity = class InterviewProcessEntity {
};
exports.InterviewProcessEntity = InterviewProcessEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], InterviewProcessEntity.prototype, "interview_process_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 255 }),
    __metadata("design:type", String)
], InterviewProcessEntity.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], InterviewProcessEntity.prototype, "vacancy_id", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], InterviewProcessEntity.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], InterviewProcessEntity.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => vacancy_entity_1.VacancyEntity, vacancy => vacancy.interviewProcesses),
    (0, typeorm_1.JoinColumn)({ name: "vacancy_id" }),
    __metadata("design:type", vacancy_entity_1.VacancyEntity)
], InterviewProcessEntity.prototype, "vacancy", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => interview_entity_1.InterviewEntity, interview => interview.interviewProcess),
    __metadata("design:type", Array)
], InterviewProcessEntity.prototype, "interviews", void 0);
exports.InterviewProcessEntity = InterviewProcessEntity = __decorate([
    (0, typeorm_1.Entity)("interview_process")
], InterviewProcessEntity);
