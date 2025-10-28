import { interview_details } from "../../../models/candidate";
import { interview_details_scheduled } from "../../../models/interview";

export interface GetCandidateInterviewDetailsUseCase {
    execute(application_id: number): Promise<interview_details_scheduled[]>;
}