import { VacancyCard, Vacancy } from "../../domain/models/vacancy";

export interface VacancyDataSource{
    getAllVacancyDetails(): Promise<VacancyCard[]>;
    getVacancyById(vacancyId: number): Promise<Vacancy | null>;
    getApplicationIdsByJobProfileId(jobProfileId: number): Promise<number[]>;
    getSelectorIdsByVacancyId(vacancyId: number): Promise<number[]>;
}