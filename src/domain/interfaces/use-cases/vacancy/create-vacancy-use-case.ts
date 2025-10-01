import { CreateVacancyRequest, Vacancy,  } from "../../../models/vacancy";

export interface CreateVacancyUseCase {
    execute(vacancyData: CreateVacancyRequest): Promise<Vacancy>;
}