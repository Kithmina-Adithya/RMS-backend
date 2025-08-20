import {
    SampleCreateRequestModel,
    SampleResponseModel,
    SampleUpdateRequestModel,
} from "../../domain/models/sample";

export interface iSampleEntityDatasource {
    create(data: SampleCreateRequestModel): Promise<SampleResponseModel | null>;
    //getAll(): Promise<any>;
    getById(id: number): Promise<SampleResponseModel | null>;
}
