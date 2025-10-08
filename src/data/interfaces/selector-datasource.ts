import { Selector } from "../../domain/models/selector";

export interface SelectorDataSource {
    create(userId: number, vacancy_id: number): Promise<Selector>;
    deleteSelectorsByVacancyId(vacancyId: number): Promise<boolean>;
    findByVacancyId(vacancyId: number): Promise<Selector[]>;
    removeSelectorsFromVacancy(vacancyId: number, userIds: number[]): Promise<boolean>;
}