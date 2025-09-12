import { JobProfile, CreateJobProfileRequest  } from "../../../models/job-profile";

export interface CreateJobProfileUseCase {
    execute(data: CreateJobProfileRequest): Promise<JobProfile>;
}

export interface CreateJobProfileWithPdfUseCase {
    execute(data: CreateJobProfileRequest, pdfBuffer: Buffer, pdfOriginalName: string): Promise<JobProfile>;
}
