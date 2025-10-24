import { GetFullCandidateDetails } from "../../../models/candidate";

export interface GetCandidateFullDetailsUseCase {
    execute(application_id: number): Promise<GetFullCandidateDetails>;
}