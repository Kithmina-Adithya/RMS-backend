import { JobProfile, ToggleJobProfileRequest } from "../../../models/job-profile";

export interface DeleteJobProfileUseCase {
    execute(request: ToggleJobProfileRequest): Promise<JobProfile | null>;
}