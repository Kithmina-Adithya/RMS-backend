import { InterviewProcess } from "../../domain/models/interview-process";

export interface InterviewProcessDataSource {
    create(name: string, vacancyId: number): Promise<InterviewProcess>;
    deleteInterviewProcessesByVacancyId(vacancyId: number): Promise<boolean>;
}