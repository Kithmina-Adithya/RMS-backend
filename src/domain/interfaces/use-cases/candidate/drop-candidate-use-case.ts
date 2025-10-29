import { Candidate } from "../../../models/candidate";
import { DropCandidateDetails } from "../../../models/candidate";

export interface DropCandidateUseCase{
    execute(data: DropCandidateDetails): Promise<Candidate>;
}