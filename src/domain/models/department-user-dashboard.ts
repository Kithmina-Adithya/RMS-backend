export interface QuickStats {
    pending_applications: number;
    scheduled_interviews: number;
    candidates_selected: number;
    interviews_completed: number;
}

export interface AssignedApplication {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    job_profile_id: number;
    job_profile_title: string;
    application_date: Date;
    status: string;
    cv_pdf_link?: string;
    ai_report_link?: string;
    knowledge_score?: number;
    skill_score?: number;
    value_score?: number;
    experience_score?: number;
    certification_score?: number;
    vacancy_id?: number;
}

export interface MyInterview {
    interview_id: number;
    interview_date: Date;
    interview_time_slot: string;
    candidate_name: string;
    candidate_email: string;
    job_profile_title: string;
    interview_process_name: string;
    meeting_url?: string;
    status: string;
    application_id: number;
}

export interface SelectionHistory {
    application_id: number;
    candidate_name: string;
    job_profile_title: string;
    selection_date: Date;
    current_status: string;
    interview_progress: string;
}

export interface InterviewCalendarEvent {
    interview_id: number;
    date: Date;
    time_slot: string;
    candidate_name: string;
    job_profile_title: string;
    status: string;
}

export interface PendingFeedback {
    interview_id: number;
    candidate_name: string;
    job_profile_title: string;
    interview_date: Date;
    interview_time_slot: string;
    application_id: number;
    vacancy_id?: number;
}

export interface DepartmentUserDashboardData {
    quick_stats: QuickStats;
    assigned_applications: AssignedApplication[];
    my_interviews: MyInterview[];
    selection_history: SelectionHistory[];
    pending_feedback: PendingFeedback[];
}