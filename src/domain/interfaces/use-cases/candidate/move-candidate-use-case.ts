import { Candidate, MoveCandidateDetails } from "../../../models/candidate";

export interface MoveCandidateUseCase {
    execute(data: MoveCandidateDetails): Promise<Candidate>;
}