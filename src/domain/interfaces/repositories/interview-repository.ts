import { Interview_User } from "../../models/interview";  

export interface InterviewRepository {
    getInterviewersByVacancyId(vacancyId: number): Promise<Interview_User[]>;
}