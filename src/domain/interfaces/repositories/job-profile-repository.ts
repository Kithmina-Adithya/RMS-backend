import { JobProfile, JobProfileResponse, CreateJobProfileRequest, JobProfileWithVacancyDetails } from "../../models/job-profile";   

export interface JobProfileDataSource {
    findAll(): Promise<JobProfileResponse[]>;
    findById(jobProfileId: number): Promise<JobProfileResponse | null>;
    findActiveJobProfiles(job_profile_id: number): Promise<JobProfileResponse[]>;
    findByDepartmentId(department_id: number): Promise<JobProfileResponse[]>;
    // findApprovedJobProfiles(): Promise<JobProfileResponse[]>;
    create(jobProfile: CreateJobProfileRequest): Promise<JobProfileResponse>;
    update(jobProfileId: number, jobProfile: Partial<JobProfile>): Promise<JobProfileResponse | null>;
    delete(jobProfileId: number): Promise<boolean>;

    toggleJobProfileStatus(jobProfileId: number, status: string): Promise<JobProfile | null>;

    findVacancyDetails(job_profile_id: number): Promise<JobProfileWithVacancyDetails | null>;
}