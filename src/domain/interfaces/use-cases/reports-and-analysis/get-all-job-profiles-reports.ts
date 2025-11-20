import { AllJobProfilesReportData } from "../../../models/reports-and-analysis";

export interface GetAllJobProfilesReportsUseCase {
    execute(): Promise<AllJobProfilesReportData[]>;
}
