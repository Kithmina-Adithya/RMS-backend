import exp from "constants";
import { Candidate, CreateCandidateRequest } from "../../models/candidate";

export interface CandidateRepository {
    create(candidate: CreateCandidateRequest): Promise<Candidate>;
    findByEmail(email: string): Promise<Candidate | null>;
    findByPhoneNumber(phoneNumber: string): Promise<Candidate | null>;
    findByName(name: string): Promise<Candidate | null>;
}