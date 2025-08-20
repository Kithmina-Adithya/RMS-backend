export interface SampleCreateRequestModel {
    title: string;
}

export interface SampleUpdateRequestModel {
    title: string;
    status: string;
}

export interface SampleResponseModel {
    id: number;
    title: string;
    status: string;
}