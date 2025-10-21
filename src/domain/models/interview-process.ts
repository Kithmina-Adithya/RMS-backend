export interface InterviewProcess {
    interview_process_id: number;
    name: string;
    vacancy_id: number;
    created_at: Date;
    updated_at: Date;
    selectable_status?: boolean;
    schedulable?: boolean;
}
