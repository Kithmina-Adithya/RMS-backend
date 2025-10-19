import { InterviewProcess } from "../../../models/interview-process";

export interface GetInterviewProcessUseCase {
    execute(vacancyId: number): Promise<InterviewProcess>;
}

export interface GetInterviewProcessesForSchedulingUseCase {
    execute(vacancy_id: number, application_id: number): Promise<InterviewProcess[]>;
}