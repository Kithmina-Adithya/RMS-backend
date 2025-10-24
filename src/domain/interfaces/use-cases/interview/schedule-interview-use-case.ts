import { interview_details_scheduled } from "../../../models/interview";

export interface ScheduleInterviewUseCase{
    execute(interviewData: interview_details_scheduled ): Promise<interview_details_scheduled>;
}