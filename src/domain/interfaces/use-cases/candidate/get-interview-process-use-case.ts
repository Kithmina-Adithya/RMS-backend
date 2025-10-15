import { InterviewProcess } from "../../../models/interview-process";

export interface GetInterviewProcessUseCase {
    execute(vacancyId: number): Promise<InterviewProcess>;
}