import { ApproveCandidateDetails } from "../../../models/candidate";

export interface ApproveCandidateUseCase {
    execute(ApproveData: ApproveCandidateDetails): Promise<boolean>;
}