import { CareerPageRepository } from "../interfaces/repositories/career-page-repository";
import { CandidatePublicDataSource, VacancyPublicDataSource } from "../../data/interfaces/career-page-datasource";
import { CareerPageDataSourceImpl } from "../../data/data-sources/postgresql/career-page-data-source";

import { Candidate } from "../models/candidate";
import { CandidateEntity } from "../../infrastructure/entities/candidates-entity";
import { VacancyEntity } from "../../infrastructure/entities/vacancy-entity";
import { ApplicationEntity } from "../../infrastructure/entities/application-entity";

/**
 * Repository layer bridging all career page operations:
 *  - Candidate signup/login (via CandidatePublicDataSource)
 *  - Vacancy listings (via VacancyPublicDataSource)
 *  - Application submission & selector assignment (via CareerPageDataSourceImpl)
 */
export class CareerPageRepositoryImpl implements CareerPageRepository {
  private candidateDS?: CandidatePublicDataSource;
  private vacancyDS?: VacancyPublicDataSource;
  private careerDS?: CareerPageDataSourceImpl;

  constructor(
    candidateDS?: CandidatePublicDataSource,
    vacancyDS?: VacancyPublicDataSource,
    careerDS?: CareerPageDataSourceImpl
  ) {
    this.candidateDS = candidateDS;
    this.vacancyDS = vacancyDS;
    this.careerDS = careerDS;
  }

  /* ----------------- Candidate (Public) ----------------- */
  async findCandidateByEmail(email: string): Promise<Candidate | null> {
    if (!this.candidateDS) throw new Error("Candidate data source not initialized.");
    return this.candidateDS.findByEmail(email);
  }

  async findCandidateByPhone(phone: string): Promise<Candidate | null> {
    if (!this.candidateDS) throw new Error("Candidate data source not initialized.");
    return this.candidateDS.findByPhoneNumber(phone);
  }

  async createCandidateWithPassword(input: {
    name: string;
    email: string;
    phone_number?: string;
    password_hash: string;
    status?: string;
  }): Promise<Candidate> {
    if (!this.candidateDS) throw new Error("Candidate data source not initialized.");
    return this.candidateDS.createWithPassword(input);
  }

  async findCandidateById(candidate_id: number): Promise<CandidateEntity | null> {
    if (!this.careerDS) throw new Error("CareerPage data source not initialized.");
    return this.careerDS.findCandidateById(candidate_id);
  }

  /* ----------------- Vacancy (Public) ----------------- */
  async getActiveVacancies(): Promise<any[]> {
    if (!this.vacancyDS) throw new Error("Vacancy data source not initialized.");
    return this.vacancyDS.getActiveVacanciesWithDetails();
  }

  async findVacancyById(vacancy_id: number): Promise<VacancyEntity | null> {
    if (!this.careerDS) throw new Error("CareerPage data source not initialized.");
    return this.careerDS.findVacancyById(vacancy_id);
  }

  /* ----------------- Application (Career Page) ----------------- */
  async createApplication(data: Partial<ApplicationEntity>): Promise<ApplicationEntity> {
    if (!this.careerDS) throw new Error("CareerPage data source not initialized.");
    return this.careerDS.createApplication(data);
  }

  async getSelectorLoadsForVacancy(
    vacancy_id: number
  ): Promise<Array<{ selectorId: number; userId: number; load: number }>> {
    if (!this.careerDS) throw new Error("CareerPage data source not initialized.");
    return this.careerDS.getSelectorLoadsForVacancy(vacancy_id);
  }

  async setApplicationSelector(application_id: number, userId: number): Promise<void> {
    if (!this.careerDS) throw new Error("CareerPage data source not initialized.");
    return this.careerDS.setApplicationSelector(application_id, userId);
  }

  async findExistingApplication(candidate_id: number, vacancy_id: number): Promise<ApplicationEntity | null> {
  if (!this.careerDS) throw new Error("CareerPage data source not initialized.");
  return this.careerDS.findExistingApplication(candidate_id, vacancy_id);
  }

  async getApplicationsByCandidate(candidate_id: number): Promise<ApplicationEntity[]> {
  if (!this.careerDS) throw new Error("CareerPage data source not initialized.");
  return this.careerDS.getApplicationsByCandidate(candidate_id);
  }

}
