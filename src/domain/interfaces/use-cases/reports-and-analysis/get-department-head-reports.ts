import { DepartmentHeadsReportData } from "../../../models/reports-and-analysis";

export interface GetDepartmentHeadReportsUseCase {
    execute(): Promise<DepartmentHeadsReportData[]>;
}