import { FeedbackReportData } from "../../../models/reports-and-analysis";

export interface GetFeedbackReportUseCase {
    execute(): Promise<FeedbackReportData[]>;
}