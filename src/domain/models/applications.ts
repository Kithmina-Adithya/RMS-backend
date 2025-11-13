export interface ApplicationInfo {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    selector_id: number | null;
    selector_name: string | null;
    application_status?: string;
}

export interface CreateApplicationRequest {
    name: string;
    email: string;
    phone_number?: string;
    job_profile_id: number;
    performedByUserId: number;
    skills_score?: number;
    values_score?: number;
    knowledge_score?: number;
    experience_score?: number;
    certifications_score?: number;
    AI_report_link?: string;
    CV_PDF_link?: string;
    vacancy_id?: number;
    selector_id?: number;
    created_at?: Date;
    updated_at?: Date;
    status?: string;
    cv_storage_key?: string;
    stored_cv_filename?: string;
    stored_cv_path?: string;
    extractedData?: any; // The full extracted CV data from AI
}

export interface ApplicationData {
    application_id: number;
    job_profile_id: number;
    job_profile_title?: string;
    vacancy_id?: number;
    candidate_id: number;
    name: string;
    email: string;
    phone_number?: string;
    selector_id?: number;
    selector_name?: string;
    skills_score?: number;
    values_score?: number;
    knowledge_score?: number;
    experience_score?: number;
    certifications_score?: number;
    AI_report_link?: string;
    CV_PDF_link?: string;
    status: string;
    created_at: Date;
    updated_at: Date;
    job_profile_details?: JobProfileDetails;
}

export interface JobProfileDetails {
    job_profile_id: number;
    skills?: string;
    values?: string;
    knowledge?: string;
    experience?: string;
    certifications?: string;
}