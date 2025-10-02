import { InterviewProcess } from "../../models/interview-process";

export interface InterviewProcessRepository {
    deleteInterviewProcessesByVacancyId(vacancyId: number): Promise<boolean>;
}