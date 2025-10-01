import { VacancyCard, Vacancy } from "../../models/vacancy";
import { VacancyDataSource } from "../../../data/interfaces/vacancy-datasource";

export class GetAllVacancyCardsUseCase {
  constructor(private vacancyRepository: VacancyDataSource) {}

  async execute(): Promise<VacancyCard[]> {
    return this.vacancyRepository.getAllVacancyDetails();
  }
}

export class GetVacancyByIdUseCase{
  constructor(private vacancyRepository: VacancyDataSource){}

  async execute(vacancyId: number): Promise<Vacancy | null> {
    return this.vacancyRepository.getVacancyById(vacancyId);
  }
}