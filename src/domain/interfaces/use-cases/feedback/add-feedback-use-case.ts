import { InterviewFeedback } from "../../../models/feedback";

export interface AddFeedbackToInterviewUseCase {
    execute(feedbackData: InterviewFeedback): Promise<InterviewFeedback>;
}