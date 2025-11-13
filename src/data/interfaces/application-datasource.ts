import { int } from "zod";
import { ApplicationData, ApplicationInfo, CreateApplicationRequest } from "../../domain/models/applications";
import { ApproveCandidateDetails, Candidate } from "../../domain/models/candidate";
import { interview_details_scheduled } from "../../domain/models/interview";

export interface ApplicationDataSource {
    getApplicationDetailsByJobProfileId(jobProfileId: number): Promise<ApplicationInfo[]>;
    countApplicationsBySelector(selectorId: number): Promise<number>;
    assignApplicationToSelector(applicationId: number, selectorId: number): Promise<boolean>;
    countBySelector(selectorId: number): Promise<number>;

    // Get shortlisting count
    getShortlistCountsForVacancies(job_profile_id: number): Promise<number>;


    findByCandidateEmailAndPhone(email: string, phone_number: string, job_profile_id: number): Promise<ApplicationInfo | null>;
    findByCandidatePhoneNumber(phone_number: string, job_profile_id: number): Promise<ApplicationInfo | null>;

    create(candidateData: Candidate, applicationData: CreateApplicationRequest): Promise<ApplicationData>;
    
    findById(applicationId: number): Promise<ApplicationInfo | null>;
    updateStatus(applicationId: number, status: string): Promise<boolean>;
    
    getInterviewDetails(application_id: number): Promise<interview_details_scheduled[]>;

    updateDepartmentHeadApprovalStatus(approveData: { application_id: number; userId: number; Status: string; }): Promise<boolean>;
    updateHrApprovalStatus(approveData: ApproveCandidateDetails): Promise<boolean>;

    updateByJobProfileId(job_profile_id: number, vacancy_id: number): Promise<void>;
}