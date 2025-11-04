import { GetAnalysisData } from "../../../models/reports-and-analysis";

export interface GetAnalysisDataUseCase {
    execute(): Promise<GetAnalysisData>;
}
