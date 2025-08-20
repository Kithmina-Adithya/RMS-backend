import {
    SampleCreateRequestModel,
    SampleResponseModel,
} from "../../../models/sample";

export interface CreateSampleUseCase {
    execute(Sample: SampleCreateRequestModel
    ): Promise<SampleResponseModel | null>;
}