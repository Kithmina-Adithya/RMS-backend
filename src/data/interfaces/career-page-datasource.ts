import { Candidate } from "../../domain/models/candidate";
import { CandidateEntity } from "../../infrastructure/entities/candidates-entity";
import { VacancyEntity } from "../../infrastructure/entities/vacancy-entity";
import { ApplicationEntity } from "../../infrastructure/entities/application-entity";
import { promises } from "dns";

export interface CareerPageDataSource {
  findCandidateById(candidate_id: number): Promise<CandidateEntity | null>;
  findVacancyById(vacancy_id: number): Promise<VacancyEntity | null>;
  createApplication(data: Partial<ApplicationEntity>): Promise<ApplicationEntity>;

  /** selectors configured for a vacancy + their current load (assigned application count for that vacancy) */
  getSelectorLoadsForVacancy(
    vacancy_id: number
  ): Promise<Array<{ selectorId: number; userId: number; load: number }>>;

  /** set selector (userId) for application */
  setApplicationSelector(application_id: number, userId: number): Promise<void>;
}


export interface CandidatePublicDataSource {
  findByEmail(email: string): Promise<Candidate | null>;
  findByPhoneNumber(phone: string): Promise<Candidate | null>;
  createWithPassword(input: {
    name: string;
    email: string;
    phone_number?: string;
    password_hash: string;
    status?: string;
  }): Promise<Candidate>;
}


export interface VacancyPublicDataSource {
  getActiveVacanciesWithDetails(): Promise<any[]>;
}

export interface ApplicationDataSource {
  getApplicationTrackDetails(): Promise<any[]>;
}


