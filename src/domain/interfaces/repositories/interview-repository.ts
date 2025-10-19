import { Interview_User, interview_details_scheduled } from "../../models/interview";  

export interface InterviewRepository {
    getInterviewersByVacancyId(vacancyId: number): Promise<Interview_User[]>;
    scheduleInterview(interviewData: interview_details_scheduled): Promise<interview_details_scheduled>;
    hasScheduledInterview(applicationId: number): Promise<boolean>;
}