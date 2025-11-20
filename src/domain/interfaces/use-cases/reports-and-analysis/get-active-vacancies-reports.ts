import { ActiveVacanciesReportData } from "../../../models/reports-and-analysis";

export interface GetActiveVacanciesReportsUseCase {
    execute(): Promise<ActiveVacanciesReportData[]>;
}
