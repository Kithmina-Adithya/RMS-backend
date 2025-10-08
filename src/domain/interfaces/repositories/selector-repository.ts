import { Selector } from "../../models/selector";

export interface SelectorRepository {
    create(userId: number, vacancyId: number): Promise<Selector>;
    deleteSelectorsByVacancyId(vacancyId: number): Promise<boolean>;
    findByVacancyId(vacancyId: number): Promise<Selector[]>;
    removeSelectorsFromVacancy(vacancyId: number, userIds: number[]): Promise<boolean>;
}