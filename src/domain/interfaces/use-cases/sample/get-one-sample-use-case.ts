import { SampleResponseModel } from "../../../models/sample";

export interface GetOneSampleUseCase {
    execute(id: number): Promise<SampleResponseModel | null>;
}
