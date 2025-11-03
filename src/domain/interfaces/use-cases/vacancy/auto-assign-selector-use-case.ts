import { AutoAssignSelectorsRequest, Vacancy } from "../../../models/vacancy";

export interface AutoAssignSelectorsUseCase {
    execute(vacancyData: AutoAssignSelectorsRequest): Promise<Vacancy>;
}