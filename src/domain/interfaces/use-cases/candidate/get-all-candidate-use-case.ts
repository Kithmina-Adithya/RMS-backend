import { GetCandidateAll } from "../../../models/candidate";

export interface GetCandidateAllUseCase {
    execute(vacancy_id: number, userId: number): Promise<GetCandidateAll[]>;
}