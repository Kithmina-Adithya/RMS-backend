import { interview_details } from "../../../models/interview";

export interface GetCandidateInterviewDetailsUseCase {
    execute(application_id: number): Promise<interview_details[]>;
}