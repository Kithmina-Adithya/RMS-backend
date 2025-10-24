import { interview_details_scheduled, ToggleStatusData } from "../../../models/interview";

export interface ToggleInterviewStatusUseCase {
    execute(toggleStatusData: ToggleStatusData): Promise<interview_details_scheduled>;
}