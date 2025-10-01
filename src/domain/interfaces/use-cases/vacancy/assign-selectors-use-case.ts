import { Vacancy, AssignSelectorRequest } from "../../../models/vacancy";

export interface AssignApplicationsToSelectorsUseCase {
    execute(vacancyData: AssignSelectorRequest): Promise<Vacancy>;
}