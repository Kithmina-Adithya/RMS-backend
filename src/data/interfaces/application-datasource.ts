import { int } from "zod";
import { ApplicationData, ApplicationInfo, CreateApplicationRequest } from "../../domain/models/applications";
import { Candidate } from "../../domain/models/candidate";

export interface ApplicationDataSource {
    getApplicationDetailsByJobProfileId(jobProfileId: number): Promise<ApplicationInfo[]>;
    countApplicationsBySelector(selectorId: number): Promise<number>;
    assignApplicationToSelector(applicationId: number, selectorId: number): Promise<boolean>;
    countBySelector(selectorId: number): Promise<number>;

    // Get shortlisting count
    getShortlistCountsForVacancies(job_profile_id: number): Promise<number>;
    
    
    findByCandidateEmail(email: string, job_profile_id: number): Promise<ApplicationInfo | null>;
    findByCandidatePhoneNumber(phone_number: string, job_profile_id: number): Promise<ApplicationInfo | null>;

    create(candidateData: Candidate, applicationData: CreateApplicationRequest): Promise<ApplicationData>;
}