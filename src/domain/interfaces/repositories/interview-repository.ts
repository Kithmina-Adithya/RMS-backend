import { InterviewFeedback } from "../../models/feedback";
import { Interview_User, interview_details_scheduled } from "../../models/interview";  
import { ToggleStatusData } from "../../models/interview";

export interface InterviewRepository {
    getInterviewersByVacancyId(vacancyId: number): Promise<Interview_User[]>;
    scheduleInterview(interviewData: interview_details_scheduled): Promise<interview_details_scheduled>;
    hasScheduledInterview(applicationId: number): Promise<boolean>;
    findById(interviewId: number): Promise<interview_details_scheduled | null>;
    updateStatus(toggleStatusData: ToggleStatusData): Promise<interview_details_scheduled | null>;
    findScheduledInterviewsByApplicationId(applicationId: number): Promise<interview_details_scheduled[]>;
    addFeedback(feedbackData: InterviewFeedback): Promise<InterviewFeedback | null>;
}