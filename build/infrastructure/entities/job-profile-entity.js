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
exports.JobProfileEntity = void 0;
const typeorm_1 = require("typeorm");
const department_entity_1 = require("./department-entity");
const user_entity_1 = require("./user-entity");
const application_entity_1 = require("./application-entity");
const vacancy_entity_1 = require("./vacancy-entity");
let JobProfileEntity = class JobProfileEntity {
};
exports.JobProfileEntity = JobProfileEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], JobProfileEntity.prototype, "job_profile_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 150 }),
    __metadata("design:type", String)
], JobProfileEntity.prototype, "job_profile_title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer" }),
    __metadata("design:type", Number)
], JobProfileEntity.prototype, "department_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], JobProfileEntity.prototype, "skills", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], JobProfileEntity.prototype, "values", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], JobProfileEntity.prototype, "knowledge", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], JobProfileEntity.prototype, "experience", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer", nullable: true }),
    __metadata("design:type", Number)
], JobProfileEntity.prototype, "carder_amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "integer", nullable: true }),
    __metadata("design:type", Number)
], JobProfileEntity.prototype, "reporting_job_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 20 }),
    __metadata("design:type", String)
], JobProfileEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], JobProfileEntity.prototype, "rejection_reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], JobProfileEntity.prototype, "certifications", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], JobProfileEntity.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], JobProfileEntity.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => department_entity_1.DepartmentEntity, department => department.jobProfiles),
    (0, typeorm_1.JoinColumn)({ name: "department_id" }),
    __metadata("design:type", department_entity_1.DepartmentEntity)
], JobProfileEntity.prototype, "department", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_entity_1.UserEntity, user => user.jobProfile),
    __metadata("design:type", Array)
], JobProfileEntity.prototype, "users", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => vacancy_entity_1.VacancyEntity, vacancy => vacancy.jobProfile),
    __metadata("design:type", Array)
], JobProfileEntity.prototype, "vacancies", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => application_entity_1.ApplicationEntity, application => application.jobProfile),
    __metadata("design:type", Array)
], JobProfileEntity.prototype, "applications", void 0);
exports.JobProfileEntity = JobProfileEntity = __decorate([
    (0, typeorm_1.Entity)("job_profiles")
], JobProfileEntity);
//alter table job_profiles
//add column carder_amount int,
//add column certifications text,
//add column status varchar(20),
//add column rejection_reason text,
//add column reporting_job_id int;
// alter table job_profiles rename job_title to job_profile_title;
// alter table job_profiles drop column cloudinary_public_id;
// alter table job_profiles drop column pdf_file_name;
// alter table job_profiles drop column pdf_file_path;
// alter table job_profiles drop column is_active;
// alter table job_profiles drop column is_approved:
// alter table job_profiles drop column approved_by;
