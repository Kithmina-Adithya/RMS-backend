import { int } from "zod";
import { ApplicationInfo } from "../../domain/models/applications";

export interface ApplicationDataSource {
    getApplicationDetailsByJobProfileId(jobProfileId: number): Promise<ApplicationInfo[]>;
}