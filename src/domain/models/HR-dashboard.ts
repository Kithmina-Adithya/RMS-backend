export interface QuickStats {
    positions_opened: number;
    total_applicants: number;
    active_job_profiles: number;
}

export interface InterviewCalendar {
    job_profile_id: number;
    job_profile_title: string;
    interview_date: Date;
    interview_time_slot: string;
    interview_link: string;
    interviewers: {
        interviewer_id: number;
        interviewer_name: string;
    }[];
}

export interface RecruitmentStage {
    job_profile_title: string;
    stages: {
        [status: string]: number;
    };
}

export interface ActiveVacancyDetail {
    vacancy_id: number;
    job_profile_title: string;
    department_name: string;
    vacancy_count: number;
}

export interface HRDashboardData {
    quick_stats: QuickStats;
    active_vacancies_count: number;
    job_profiles_count: number;
    total_candidates_count: number;
    active_users_count: number;
    interview_calendar: InterviewCalendar[];
    recruitment_stages: RecruitmentStage[];
    active_vacancy_details: ActiveVacancyDetail[];
}