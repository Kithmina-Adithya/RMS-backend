import { Interview_User, InterviewCancellationInfo } from "../../domain/models/interview";

export interface InterviewDataSource {
    getInterviewCancellationInfo(interviewId: number): Promise<InterviewCancellationInfo | null>;
    getScheduledInterviewsByProcessIds(interviewProcessIds: number[]): Promise<any[]>;
    deleteInterviewsByProcessIds(interview_process_id: number[]): Promise<boolean>;
    getInterviewersByVacancyId(vacancyId: number): Promise<Interview_User[]>;
}