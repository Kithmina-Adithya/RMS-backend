import { UserActivityReportData } from "../../../models/reports-and-analysis";

export interface GetUserActivityReportsUseCase {
    execute(): Promise<UserActivityReportData[]>;
}       