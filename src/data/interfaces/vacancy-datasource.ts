import { VacancyCard, Vacancy, VacancyCandidatePage} from "../../domain/models/vacancy";

export interface VacancyDataSource{
    getAllVacancyDetails(): Promise<VacancyCard[]>;
    getVacancyById(vacancyId: number): Promise<Vacancy | null>;
    getApplicationIdsByJobProfileId(jobProfileId: number): Promise<number[]>;
    getSelectorIdsByVacancyId(vacancyId: number): Promise<number[]>;
    updateVacancyStatusesToActive(): Promise<number>;
    closeExpiredVacancies(): Promise<number>;
    getUpcomingVacancies(daysAhead?: number): Promise<VacancyCard[]>;
    getVacanciesByDepartmentId(departmentId: number): Promise<VacancyCard[]>;
<<<<<<< HEAD
    getActiveVacancies(): Promise<VacancyCandidatePage[]>;
=======

    findActiveVacanciesByJobProfileId(jobProfileId: number): Promise<Vacancy[]>;
>>>>>>> 9c6850d8f662035166ef476d8f210749cb014692
}