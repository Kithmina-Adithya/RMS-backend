"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobProfileRepositoryImpl = void 0;
const job_profile_entity_1 = require("../../../infrastructure/entities/job-profile-entity");
const datasource_1 = require("../../../infrastructure/connection/datasource");
class JobProfileRepositoryImpl {
    constructor() {
        this.JobProfileRepository = datasource_1.AppDataSource.getRepository(job_profile_entity_1.JobProfileEntity);
    }
    findAll() {
        return __awaiter(this, void 0, void 0, function* () {
            const jobProfiles = yield this.JobProfileRepository.find({
                relations: ['department', 'users'],
                order: { created_at: 'DESC' }
            });
            return jobProfiles.map(this.mapToResponse);
        });
    }
    findById(job_profile_id) {
        return __awaiter(this, void 0, void 0, function* () {
            const jobProfile = yield this.JobProfileRepository.findOne({
                where: { job_profile_id: job_profile_id },
                relations: ['department', 'users'] // users relation added to count users
            });
            return jobProfile ? this.mapToResponse(jobProfile) : null;
        });
    }
    // get job profiles and if there are vacancies for that job profile, then set a flag true
    getNonVacancyJobProfiles() {
        return __awaiter(this, void 0, void 0, function* () {
            const jobProfiles = yield this.JobProfileRepository.find({
                relations: ['department', 'users', 'vacancies']
            });
            return jobProfiles.map(entity => (Object.assign(Object.assign({}, this.mapToResponse(entity)), { has_vacancies: entity.vacancies && entity.vacancies.length > 0 })));
        });
    }
    findActiveJobProfiles(job_profile_id) {
        return __awaiter(this, void 0, void 0, function* () {
            const jobProfiles = yield this.JobProfileRepository.find({
                where: { status: 'Active', job_profile_id: job_profile_id },
                relations: ['department', 'users']
            });
            return jobProfiles.map(this.mapToResponse);
        });
    }
    findByDepartmentId(department_Id) {
        return __awaiter(this, void 0, void 0, function* () {
            const jobProfiles = yield this.JobProfileRepository.find({
                where: { department_id: department_Id },
                relations: ['department'],
                order: { created_at: 'DESC' }
            });
            return jobProfiles.map(this.mapToResponse);
        });
    }
    create(jobProfile) {
        return __awaiter(this, void 0, void 0, function* () {
            const entity = this.JobProfileRepository.create(jobProfile);
            const savedEntity = yield this.JobProfileRepository.save(entity);
            const fullEntity = yield this.JobProfileRepository.findOne({
                where: { job_profile_id: savedEntity.job_profile_id },
                relations: ['department']
            });
            return this.mapToResponse(fullEntity);
        });
    }
    update(jobProfileId, jobProfile) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.JobProfileRepository.update(jobProfileId, jobProfile);
            const updatedEntity = yield this.JobProfileRepository.findOne({
                where: { job_profile_id: jobProfileId },
                relations: ['department']
            });
            return updatedEntity ? this.mapToResponse(updatedEntity) : null;
        });
    }
    // handle activate and deactivate job profile
    toggleJobProfileStatus(jobProfileId, status) {
        return __awaiter(this, void 0, void 0, function* () {
            const jobProfile = yield this.JobProfileRepository.findOne({
                where: { job_profile_id: jobProfileId }
            });
            if (!jobProfile) {
                return null;
            }
            jobProfile.status = status;
            yield this.JobProfileRepository.save(jobProfile);
            return this.mapToResponse(jobProfile);
        });
    }
    delete(jobProfileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield this.JobProfileRepository.delete(jobProfileId);
            return result.affected !== undefined;
        });
    }
    findJPforCardView() {
        return __awaiter(this, void 0, void 0, function* () {
            const jobProfiles = yield this.JobProfileRepository.find({
                relations: ['department', 'users'],
            });
            return jobProfiles.map(this.mapToResponse);
        });
    }
    getReportingJobRole(jobProfileId) {
        return __awaiter(this, void 0, void 0, function* () {
            // validate the job profile id is 0 or other
            if (jobProfileId === 0) {
                return null;
            }
            const jobProfile = yield this.JobProfileRepository.findOne({
                where: { job_profile_id: jobProfileId }
            });
            // send only the job profile title and id
            if (!jobProfile) {
                return null;
            }
            const jobProfileResponse = {
                job_profile_id: jobProfile.job_profile_id,
                job_profile_title: jobProfile.job_profile_title,
            };
            return jobProfileResponse;
        });
    }
    mapToResponse(entity) {
        var _a, _b;
        return {
            job_profile_id: entity.job_profile_id,
            job_profile_title: entity.job_profile_title,
            department_id: entity.department_id,
            skills: entity.skills,
            values: entity.values,
            knowledge: entity.knowledge,
            experience: entity.experience,
            certifications: entity.certifications,
            carder_amount: entity.carder_amount,
            reporting_job_id: entity.reporting_job_id,
            status: entity.status,
            rejection_reason: entity.rejection_reason,
            department_name: (_a = entity.department) === null || _a === void 0 ? void 0 : _a.department_name,
            no_of_users: ((_b = entity.users) === null || _b === void 0 ? void 0 : _b.length) || 0,
        };
    }
}
exports.JobProfileRepositoryImpl = JobProfileRepositoryImpl;
