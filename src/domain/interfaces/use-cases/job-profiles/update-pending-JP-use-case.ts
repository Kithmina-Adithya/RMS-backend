import { JobProfile, UpdatePendingJobProfileRequest } from "../../../models/job-profile";

export interface UpdatePendingJobProfileUseCase {
    execute(request: UpdatePendingJobProfileRequest): Promise<JobProfile | null>;
}