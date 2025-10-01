import { VacancyCard, Vacancy } from "../../domain/models/vacancy";

export interface VacancyDataSource{
    getAllVacancyDetails(): Promise<VacancyCard[]>;
    getVacancyById(vacancyId: number): Promise<Vacancy | null>;
}