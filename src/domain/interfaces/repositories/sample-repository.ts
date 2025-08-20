import {
    SampleCreateRequestModel,
    SampleUpdateRequestModel,
    SampleResponseModel,
} from "../../models/sample";

export interface SampleRepository {
    createSample(
        Sample: SampleCreateRequestModel
    ): Promise<SampleResponseModel | null>;
    getSample(id: number): Promise<SampleResponseModel | null>;
}
