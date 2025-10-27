import { Candidate, RecruitCandidateDetails } from "../../../models/candidate";

export interface RecruitCandidateUseCase {
    execute(data: RecruitCandidateDetails): Promise<Candidate>;
}
