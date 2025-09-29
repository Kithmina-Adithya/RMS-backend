import { JobProfile, ToggleJobProfileRequest} from "../../../models/job-profile.js";

export interface ToggleJobProfileUseCase {
  execute(request: ToggleJobProfileRequest, status: string): Promise<JobProfile>;
}