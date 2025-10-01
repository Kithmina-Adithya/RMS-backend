import { InterviewCancellationInfo } from "../../domain/models/interview";

export interface InterviewDataSource {
    getInterviewCancellationInfo(interviewId: number): Promise<InterviewCancellationInfo | null>;
}