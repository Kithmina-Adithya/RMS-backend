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
exports.GetJobProfilesForCardViewUseCase = exports.GetJobProfilesByDepartmentUseCase = exports.GetJobProfileByIdUseCase = exports.GetNonVacancyJobProfilesUseCase = exports.GetAllJobProfilesUseCase = void 0;
class GetAllJobProfilesUseCase {
    constructor(jobProfileRepository) {
        this.jobProfileRepository = jobProfileRepository;
    }
    execute() {
        return __awaiter(this, void 0, void 0, function* () {
            const job_profiles = yield this.jobProfileRepository.findAll();
            return job_profiles;
        });
    }
}
exports.GetAllJobProfilesUseCase = GetAllJobProfilesUseCase;
class GetNonVacancyJobProfilesUseCase {
    constructor(jobProfileRepository) {
        this.jobProfileRepository = jobProfileRepository;
    }
    execute() {
        return __awaiter(this, void 0, void 0, function* () {
            const job_profiles = yield this.jobProfileRepository.getNonVacancyJobProfiles();
            return job_profiles;
        });
    }
}
exports.GetNonVacancyJobProfilesUseCase = GetNonVacancyJobProfilesUseCase;
class GetJobProfileByIdUseCase {
    constructor(jobProfileRepository, departmentRepository) {
        this.jobProfileRepository = jobProfileRepository;
        this.departmentRepository = departmentRepository;
    }
    execute(jobProfileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const profile = yield this.jobProfileRepository.findById(jobProfileId);
            if (!profile) {
                return null;
            }
            // Get department name
            const department = yield this.departmentRepository.findById(profile.department_id);
            // Get number of users for this job profile
            const noOfUsers = profile.no_of_users || 0;
            // Get vacancy count
            const vacancyCount = 1; // add vacancy logic here after creating vacancy module
            // Calculate minimum carder amount
            const minimumCarderAmount = noOfUsers + vacancyCount;
            // You might need to get the reporting job role name instead of ID
            // This assumes you have a way to get the job role name by ID
            const reportingJobRole = yield this.jobProfileRepository.getReportingJobRole(profile.reporting_job_id || 0);
            return {
                job_profile_id: profile.job_profile_id,
                job_profile_title: profile.job_profile_title,
                department_name: (department === null || department === void 0 ? void 0 : department.department_name) || '',
                carder_amount: profile.carder_amount,
                reporting_job_id: profile.reporting_job_id,
                reporting_job_role: (reportingJobRole === null || reportingJobRole === void 0 ? void 0 : reportingJobRole.job_profile_title) || '',
                knowledge: profile.knowledge || '',
                skills: profile.skills || '',
                values: profile.values || '',
                experience: profile.experience || '',
                certifications: profile.certifications || '',
                minimum_carder_amount: minimumCarderAmount,
                no_of_users: noOfUsers,
                vacancy_count: vacancyCount,
                status: profile.status
            };
        });
    }
}
exports.GetJobProfileByIdUseCase = GetJobProfileByIdUseCase;
class GetJobProfilesByDepartmentUseCase {
    constructor(jobProfileRepository) {
        this.jobProfileRepository = jobProfileRepository;
    }
    execute(department_id) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.jobProfileRepository.findByDepartmentId(department_id);
        });
    }
}
exports.GetJobProfilesByDepartmentUseCase = GetJobProfilesByDepartmentUseCase;
// get job profiles for card view
//* Job_profile_id , Job_profile_title,Department_id, Status  only this details filter out
class GetJobProfilesForCardViewUseCase {
    constructor(jobProfileRepository) {
        this.jobProfileRepository = jobProfileRepository;
    }
    execute() {
        return __awaiter(this, void 0, void 0, function* () {
            const jobProfiles = yield this.jobProfileRepository.findJPforCardView(); // Use the specific method
            return jobProfiles.map(({ job_profile_id, job_profile_title, department_id, department_name, status, no_of_users }) => ({
                job_profile_id,
                job_profile_title,
                department_id,
                department_name,
                status,
                no_of_users: no_of_users || 0
            }));
        });
    }
}
exports.GetJobProfilesForCardViewUseCase = GetJobProfilesForCardViewUseCase;
// export class GetApprovedJobProfilesUseCase {
//   constructor(private jobProfileRepository: JobProfileDataSource) {}
//   async execute(): Promise<JobProfileResponse[]> {
//     return await this.jobProfileRepository.findApprovedJobProfiles();
//   }
// }
