import { AIModelResponse, JobProfileData } from "../../../models/AI-model";

export interface ExtractJPPDFFromRequestUseCase {
  execute(pdfFile: Express.Multer.File, additionalData?: any): Promise<JobProfileData>;
}