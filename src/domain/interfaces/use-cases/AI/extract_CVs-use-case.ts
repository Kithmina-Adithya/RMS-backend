import { ExtractCVDetails } from "../../../models/candidate";

export interface ExtractCVsFromRequestUseCase {
    execute(job_profile_id: number, cvFiles: Express.Multer.File[]): Promise<ExtractCVDetails[]>;
}

export interface cleanupCVFiles {
    cleanupFiles(files: Express.Multer.File[]): void;
}