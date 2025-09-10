import { JobProfile, CreateJobProfileRequest  } from "../../../models/job-profile";

export interface CreateJobProfileUseCase {
    execute(data: CreateJobProfileRequest): Promise<JobProfile>;
}
