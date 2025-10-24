import { Candidate } from "../../models/candidate";
import { CandidateEntity } from "../../../infrastructure/entities/candidates-entity";
import { VacancyEntity } from "../../../infrastructure/entities/vacancy-entity";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";

export interface CareerPageRepository {
  // Candidate (public)
  findCandidateByEmail(email: string): Promise<Candidate | null>;
  findCandidateByPhone(phone: string): Promise<Candidate | null>;
  createCandidateWithPassword(input: {
    name: string;
    email: string;
    phone_number?: string;
    password_hash: string;
    status?: string;
  }): Promise<Candidate>;

  // Vacancy (public)
  getActiveVacancies(): Promise<any[]>;

  findCandidateById(candidate_id: number): Promise<CandidateEntity | null>;
  findVacancyById(vacancy_id: number): Promise<VacancyEntity | null>;
  createApplication(data: Partial<ApplicationEntity>): Promise<ApplicationEntity>;

  getSelectorLoadsForVacancy(
    vacancy_id: number
  ): Promise<Array<{ selectorId: number; userId: number; load: number }>>;

  setApplicationSelector(application_id: number, userId: number): Promise<void>;

  findExistingApplication(candidate_id: number, vacancy_id: number): Promise<ApplicationEntity | null>;

  getApplicationsByCandidate(candidate_id: number): Promise<ApplicationEntity[]>;
}
