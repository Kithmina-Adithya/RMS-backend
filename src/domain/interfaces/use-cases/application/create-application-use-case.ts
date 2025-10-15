import { ApplicationData, CreateApplicationRequest } from "../../../models/applications";

export interface CreateApplicationUseCase {
  execute(application: CreateApplicationRequest, cvFiles: Express.Multer.File[]): Promise<ApplicationData>;
}