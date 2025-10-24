export interface InterviewFeedback {
    feedback_id?: number;
    interview_id: number;
    application_id: number;
    user_id: number;
    status?: string;
    basic_qualifications_feedback?: number;
    additional_qualifications_feedback?: number;
    additional_experience_feedback?: number;
    achievements_feedback?: number;
    performance_feedback?: number;
    overall_feedback?: string;
}