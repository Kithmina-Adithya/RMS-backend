import { Vacancy, UpdateVacancyRequest } from "../../../models/vacancy";

export interface UpdateVacancyUseCase {
    execute(vacancyData: UpdateVacancyRequest): Promise<Vacancy>;
}
