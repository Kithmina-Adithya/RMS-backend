import { int } from "zod";
import { ApplicationInfo } from "../../domain/models/applications";

export interface ApplicationDataSource {
    getApplicationDetailsByJobProfileId(jobProfileId: number): Promise<ApplicationInfo[]>;
    countApplicationsBySelector(selectorId: number): Promise<number>;
    assignApplicationToSelector(applicationId: number, selectorId: number): Promise<boolean>;
    countBySelector(selectorId: number): Promise<number>;

    // Get shortlisting count
    getShortlistCountsForVacancies(job_profile_id: number): Promise<number>;
}