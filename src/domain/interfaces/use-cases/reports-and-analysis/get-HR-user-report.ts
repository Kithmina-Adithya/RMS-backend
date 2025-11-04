import { HRUsersReportData } from "../../../models/reports-and-analysis";

export interface GetHRUserReportsUseCase {
    execute(): Promise<HRUsersReportData[]>;
}