import { ApplicationInfo, CreateApplicationRequest, ApplicationData } from "../../models/applications";
import { Candidate } from "../../models/candidate";
import { interview_details_scheduled } from "../../models/interview";

export interface ApplicationRepository {
    assignApplicationToSelector(applicationId: number, selectorId: number): Promise<boolean>;
    countBySelector(selectorId: number): Promise<number>;
    getApplicationDetailsByJobProfileId(jobProfileId: number): Promise<ApplicationInfo[]>;

    findByCandidateEmailAndPhone(email: string, phone_number: string, job_profile_id: number): Promise<ApplicationInfo | null>;
    findByCandidatePhoneNumber(phone_number: string, job_profile_id: number): Promise<ApplicationInfo | null>;

    create(candidateData: Candidate, applicationData: CreateApplicationRequest): Promise<ApplicationData>;

    findById(applicationId: number): Promise<ApplicationInfo | null>;
    updateStatus(applicationId: number, status: string): Promise<boolean>;

    getInterviewDetails(application_id: number): Promise<interview_details_scheduled[]>;

    updateDepartmentHeadApprovalStatus(approveData: { application_id: number; userId: number; Status: string; }): Promise<boolean>;
    updateHrApprovalStatus(approveData: { application_id: number; userId: number; Status: string; }): Promise<boolean>;

    updateByJobProfileId(job_profile_id: number, vacancy_id: number): Promise<void>;

    updateVacancyCount(applicationId: number, change: number): Promise<boolean>;

    updateScores(applicationId: number, scores: {
        knowledge_score?: number;
        skill_score?: number;
        value_score?: number;
        experience_score?: number;
        certification_score?: number;
        AI_report_link?: string;
    }): Promise<boolean>;
}