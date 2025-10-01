import { Vacancy, RemoveVacancyRequest } from "../../../models/vacancy";

export interface RemoveVacancyUseCase {
    execute(vacancyData: RemoveVacancyRequest): Promise<Vacancy>;
}
