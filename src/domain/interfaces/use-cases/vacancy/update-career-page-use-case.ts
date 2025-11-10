import { UpdateCareerPageDetails, Vacancy } from "../../../models/vacancy";

export interface UpdateCareerPageVacancyUseCase {
    execute(details: UpdateCareerPageDetails): Promise<Vacancy>;
}