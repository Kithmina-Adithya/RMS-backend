import { ApproveCanidateDetails } from "../../../models/candidate";

export interface ApproveCandidateUseCase {
    execute(ApproveData: ApproveCanidateDetails): Promise<boolean>;
}