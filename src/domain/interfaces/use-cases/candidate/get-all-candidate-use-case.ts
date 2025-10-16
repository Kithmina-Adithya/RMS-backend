import { CandidateDetailsResponse, CandidateDetailsResponseDPTUser } from "../../../models/candidate";

export interface GetCandidateAllUseCase {
    execute(vacancy_id: number, userId: number): Promise<CandidateDetailsResponse | CandidateDetailsResponseDPTUser>;
}