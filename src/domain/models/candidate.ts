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