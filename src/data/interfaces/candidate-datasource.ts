import { Candidate, CreateCandidateRequest } from "../../domain/models/candidate";

export interface CandidateDataSource {
    create(candidate: CreateCandidateRequest): Promise<Candidate>;
}