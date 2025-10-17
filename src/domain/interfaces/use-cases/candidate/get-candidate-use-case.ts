import { ApplicationData } from "../../../models/applications";

export interface GetCandidateDetailsUseCase {
    execute(application_id: number): Promise<ApplicationData | null>;
}
