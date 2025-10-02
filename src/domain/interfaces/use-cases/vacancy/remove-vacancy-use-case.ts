import { Vacancy, RemoveVacancyRequest } from "../../../models/vacancy";

export interface RemoveVacancyUseCase {
    execute(vacancyData: RemoveVacancyRequest): Promise<Vacancy>;
}

export interface DeleteUpcomingVacancyUseCase {
    execute(vacancyData: RemoveVacancyRequest): Promise<boolean>;
}
