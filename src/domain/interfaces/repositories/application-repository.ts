import { ApplicationInfo } from "../../models/applications";

export interface ApplicationRepository {
    assignApplicationToSelector(applicationId: number, selectorId: number): Promise<boolean>;
    countBySelector(selectorId: number): Promise<number>;
    getApplicationDetailsByJobProfileId(jobProfileId: number): Promise<ApplicationInfo[]>;
}