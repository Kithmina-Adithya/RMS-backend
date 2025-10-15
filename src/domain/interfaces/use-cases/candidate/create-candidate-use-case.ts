import { Candidate, CreateCandidateRequest } from "../../../models/candidate";

export interface CreateCandidateUseCase {
    execute(candidate: CreateCandidateRequest): Promise<Candidate>;
}