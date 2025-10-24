import { GetActiveVacanciesUseCase } from "../../interfaces/use-cases/career-page/get-active-vacancies";
import { CareerPageRepository } from "../../interfaces/repositories/career-page-repository";

export class GetActiveVacancies implements GetActiveVacanciesUseCase {
  constructor(private readonly repo: CareerPageRepository) {}
  async execute(): Promise<any[]> {
    return await this.repo.getActiveVacancies();
  }
}
