import { Candidate, CreateCandidateRequest, GetCandidateAll } from "../../domain/models/candidate";

export interface CandidateDataSource {
    create(candidate: CreateCandidateRequest): Promise<Candidate>;
    getAllCandidates(vacancy_id: number): Promise<GetCandidateAll[]>;
}