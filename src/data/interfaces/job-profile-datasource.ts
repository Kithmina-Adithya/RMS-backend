import { JobProfile, JobProfileResponse, CreateJobProfileRequest } from "../../domain/models/job-profile";

export interface JobProfileDataSource {
    findAll(): Promise<JobProfileResponse[]>;
    findById(jobProfileId: number): Promise<JobProfileResponse | null>;
    findByDepartmentId(department_id: number): Promise<JobProfileResponse[]>;
    findApprovedJobProfiles(): Promise<JobProfileResponse[]>;
    create(jobProfile: Omit<JobProfile, 'job_profile_id' | 'created_at' | 'updated_at'>): Promise<JobProfileResponse>;
    update(jobProfileId: number, jobProfile: Partial<JobProfile>): Promise<JobProfileResponse | null>;
    delete(jobProfileId: number): Promise<boolean>;
}