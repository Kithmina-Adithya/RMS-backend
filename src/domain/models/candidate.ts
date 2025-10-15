export interface Candidate {
    candidate_id: number;
    name: string;
    email: string;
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

export interface interview_details {
    interview_id: number;
    interview_date: Date;
    interview_status: string;
    meeting_link?: string;
    interviewer_details?: interviewer_details[];
}

export interface interviewer_details {
    interviewer_id: number;
    interviewer_name: string;
    interviewer_email: string;
}