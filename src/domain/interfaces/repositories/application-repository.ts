import { ApplicationInfo, CreateApplicationRequest, ApplicationData } from "../../models/applications";
import { Candidate } from "../../models/candidate";

export interface ApplicationRepository {
    assignApplicationToSelector(applicationId: number, selectorId: number): Promise<boolean>;
    countBySelector(selectorId: number): Promise<number>;
    getApplicationDetailsByJobProfileId(jobProfileId: number): Promise<ApplicationInfo[]>;
    
    findByCandidateEmail(email: string, job_profile_id: number): Promise<ApplicationInfo | null>;
    findByCandidatePhoneNumber(phone_number: string, job_profile_id: number): Promise<ApplicationInfo | null>;

    create(candidateData: Candidate, applicationData: CreateApplicationRequest): Promise<ApplicationData>;
}