import { JobProfile, JobProfileResponse, CreateJobProfileRequest, JobProfileCardViewResponse, JobProfileReporting } from "../../domain/models/job-profile";

export interface JobProfileDataSource {
    findAll(): Promise<JobProfileResponse[]>;
    findById(jobProfileId: number): Promise<JobProfileResponse | null>;
    findByDepartmentId(department_id: number): Promise<JobProfileResponse[]>;
    findJPforCardView(): Promise<JobProfileCardViewResponse[]>;
    create(jobProfile: CreateJobProfileRequest): Promise<JobProfileResponse>;
    update(jobProfileId: number, jobProfile: Partial<JobProfile>): Promise<JobProfileResponse | null>;
    delete(jobProfileId: number): Promise<boolean>;

    getReportingJobRole(jobProfileId: number): Promise<JobProfileReporting | null>;
}