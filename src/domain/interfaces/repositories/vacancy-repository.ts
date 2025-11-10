import { CreateVacancyRequest, VacancyCard, Vacancy, UpdateVacancyRequest, InterviewProcessWithId, AssignSelectorRequest, UpdateCareerPageDetails } from "../../models/vacancy";

export interface VacancyRepository {
    getAllVacancyDetails(): Promise<VacancyCard[]>;
    createVacancy(vacancyData: CreateVacancyRequest): Promise<Vacancy>;
    updateVacancy(vacancyData: UpdateVacancyRequest ): Promise<Vacancy>;
    getVacancyById(vacancyId: number): Promise<Vacancy | null>;
    getInterviewProcessById(vacancyId: number): Promise<InterviewProcessWithId[]>;
    getApplicationIdsByJobProfileId(jobProfileId: number): Promise<number[]>;
    assignSelectorsToApplications(vacancyData: AssignSelectorRequest): Promise<Vacancy>;
    deleteVacancy(vacancyId: number): Promise<boolean>;

    findActiveVacanciesByJobProfileId(jobProfileId: number): Promise<Vacancy[]>;
    updateCareerPageDetails(details: UpdateCareerPageDetails): Promise<Vacancy>;
}