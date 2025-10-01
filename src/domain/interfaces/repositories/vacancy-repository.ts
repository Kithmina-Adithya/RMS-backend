import { CreateVacancyRequest, VacancyCard, Vacancy, UpdateVacancyRequest, InterviewProcessWithId } from "../../models/vacancy";

export interface VacancyRepository {
    getAllVacancyDetails(): Promise<VacancyCard[]>;
    createVacancy(vacancyData: CreateVacancyRequest): Promise<Vacancy>;
    updateVacancy(vacancyData: UpdateVacancyRequest ): Promise<Vacancy>;
    getVacancyById(vacancyId: number): Promise<Vacancy | null>;
    getInterviewProcessById(vacancyId: number): Promise<InterviewProcessWithId[]>;
}