import { JobProfile, UpdateActiveJobProfileRequest } from "../../../models/job-profile";

export interface UpdateJobProfileUseCase {
  execute(request: UpdateActiveJobProfileRequest): Promise<JobProfile>;
}
