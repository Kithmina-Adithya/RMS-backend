import { JobProfile, ToggleJobProfileRequest } from "../../../models/job-profile";

export interface RejectJobProfileUseCase {
    execute(request: ToggleJobProfileRequest): Promise<JobProfile>;
}
