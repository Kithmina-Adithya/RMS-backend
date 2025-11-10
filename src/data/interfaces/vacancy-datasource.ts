import { VacancyCard, Vacancy, VacancyCandidatePage, UpdateCareerPageDetails} from "../../domain/models/vacancy";

export interface VacancyDataSource{
    getAllVacancyDetails(): Promise<VacancyCard[]>;
    getVacancyById(vacancyId: number): Promise<Vacancy | null>;
    getApplicationIdsByJobProfileId(jobProfileId: number): Promise<number[]>;
    getSelectorIdsByVacancyId(vacancyId: number): Promise<number[]>;
    updateVacancyStatusesToActive(): Promise<number>;
    closeExpiredVacancies(): Promise<number>;
    getUpcomingVacancies(daysAhead?: number): Promise<VacancyCard[]>;
    getVacanciesByDepartmentId(departmentId: number): Promise<VacancyCard[]>;
    getActiveVacancies(): Promise<VacancyCandidatePage[]>;
    findActiveVacanciesByJobProfileId(jobProfileId: number): Promise<Vacancy[]>;
    getActiveVacanciesByDepartmentId(departmentId: number): Promise<VacancyCandidatePage[]>;
    getAllVacancies(): Promise<VacancyCandidatePage[]>;

    updateCareerPageDetails(details: UpdateCareerPageDetails): Promise<Vacancy>;
}