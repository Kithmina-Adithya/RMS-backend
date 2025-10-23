import { InterviewFeedback } from "../../domain/models/feedback";
import { interview_details_scheduled, Interview_User, InterviewCancellationInfo } from "../../domain/models/interview";

export interface InterviewDataSource {
    getInterviewCancellationInfo(interviewId: number): Promise<InterviewCancellationInfo | null>;
    getScheduledInterviewsByProcessIds(interviewProcessIds: number[]): Promise<any[]>;
    deleteInterviewsByProcessIds(interview_process_id: number[]): Promise<boolean>;
    getInterviewersByVacancyId(vacancyId: number): Promise<Interview_User[]>;
    scheduleInterview(interviewData: interview_details_scheduled): Promise<interview_details_scheduled>;
    findScheduledInterviewsByApplicationId(applicationId: number): Promise<interview_details_scheduled[]>;
    addFeedback(feedbackData: InterviewFeedback): Promise<InterviewFeedback | null>;
}