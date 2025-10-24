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
}

export interface interviewer_details {
    interviewer_id: number;
    interviewer_name: string;
    interviewer_email: string;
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
    interview_process_name: string;
    interview_date?: Date;
    meeting_link?: string;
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