export interface Candidate {
    candidate_id: number;
    name: string;
    email: string;
    password?: string;
    phone_number?: string;
    join_date?: Date;
    status?: string;
    created_at: Date;
    updated_at: Date;
    recruited_candidate_details?: RecruitCandidateDetails;
}

export interface CreateCandidateRequest {
    name: string;
    email: string;
    phone_number?: string;
    join_date?: Date;
    status?: string;
    performedByUserId?: number;
}

/// Newly add 
export interface SigUpCandidateRequest {
    name: string;
    email: string;
    phone_number?: string;
    password: string;
    join_date?: Date;
    status?: string;
}

export interface ExtractCVDetails {
    name: string;
    email: string;
    phone_number?: string;
    job_profile_id: number;
    stored_cv_filename?: string; // Filename of stored CV on disk
    stored_cv_path?: string; // Full path to stored CV
}

export interface GetCandidateAll {
    application_id: number;
    candidate_id: number;
    vacancy_id?: number;
    job_profile_id?: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone_number?: string;
    selector_details?: selector_details[] | null;
    interview_process_details?: interview_process_details[] | null;
    interview_details?: interview_details[] | null;
    AI_score?: number;
    status: string;
    created_at: Date;
    updated_at: Date;
}

export interface selector_details {
    selector_id: number;
    selector_name: string;
    selector_email: string;
}

export interface interview_process_details {
    interview_process_id: number;
    interview_process_name: string;
    schedulable?: boolean;
}

export interface interviewer_details {
    interviewer_id: number;
    interviewer_name: string;
    interviewer_email: string;
    interview_user_comments?: string; // add the scores
    feedback_status?: string;
    feedback_scores?: feedback_scores;
}

export interface feedback_scores{
    basic_qualifications_feedback?: number;
    additional_qualifications_feedback?: number;
    additional_experience_feedback?: number;
    achievements_feedback?: number;
    performance_feedback?: number;
}

//<--------------------------------------------------------------------------------->//

export interface CandidateDetailsResponse {
    Pending: Pending[];
    Selected: Selected[];
    Interview_processing: Interview_processing[];
    Interview_Done: Interview_Done[];
    Approved: Approved[];
    Recruited: Recruited[];
    Rejected: Rejected[]; // all the Selection_rejected, Not approved, Dropped applications are there
}

//-------------------------------------------------------------------------------------//

export interface GetFullCandidateDetails {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone_number?: string;
    main_status: string; // application main status
    job_description_details?: job_description_details | null;
    candidateScores?: candidateScores;
    selector_details?: selector_details[] | null;
    interview_process_details?: interview_process_details[] | null;
    interview_details?: interview_details[] | null;
    AI_score?: number;
    AI_report_link?: string;
    CV_PDF_link?: string;
    HR_Approval_details?: HR_Approval_details;
    DPT_head_Approval_details?: DPT_head_Approval_details;
    joined_date?: Date;
}

export interface job_description_details {
    job_profile_id: number;
    job_profile_title: string;
    vacancy_id: number;
    skills?: string;
    values?: string;
    knowledge?: string;
    experience?: string;
    certifications?: string;
}

export interface candidateScores {
    skills_score?: number;
    values_score?: number;
    knowledge_score?: number;
    experience_score?: number;
    certifications_score?: number;
}

export interface CandidateDetailsResponseDPTUser {
    Pending: Pending[];
    Interview_processing: Interview_processing[];
}

export interface Pending {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone_number?: string;
    application_status: string;
    selector_details?: selector_details[] | null;
    AI_score?: number;
}

export interface Selected {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone_number?: string;
    application_status: string;
}

export interface Interview_processing {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone_number?: string;
    application_status: string;
    interview_process_details?: interview_process_details[] | null;
    interview_details?: interview_details[] | null;
}

// if the interview status --> Scheduled or Rescheduled if the status Done, Cancel, Not Atteneded
export interface interview_details {
    interview_id: number;
    interview_status: string;
    interview_process_name?: string;
    interview_date?: Date;
    meeting_link?: string;
    time_slot?: string;
    interview_user_details?: interviewer_details[] | null;
}

export interface Interview_Done {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone_number?: string;
    application_status: string;
    HR_Approval_status?: string;
    DPT_head_Approval_status?: string;
}

export interface Approved {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone_number?: string;
    application_status: string;
}

export interface Rejected {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone_number?: string;
    application_status: string;
}

export interface Recruited {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone_number?: string;
    application_status: string;
}

export interface HR_Approval_details {
    HR_approval_status?: string;
    comments?: string;
}

export interface DPT_head_Approval_details {
    DPT_head_approval_status?: string;
    comments?: string;
}

export interface ApproveCandidateDetails {
    application_id: number;
    userId: number;
    Status: string;
    rejectReason?: string;
}

export interface RecruitCandidateDetails {
    application_id: number;
    performedByUserId: number;
    joinDate: Date;
    candidate_position?: string;
    department_name?: string;
    salaryPackage?: string;
    email_body?: string;
    email_subject?: string;
}

export interface DropCandidateDetails {
    application_id: number;
    performedByUserId: number;
    dropReason?: string;
}

export interface MoveCandidateDetails {
    application_id: number;
    performedByUserId: number;
}