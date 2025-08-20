import { SampleRepository } from "../interfaces/repositories/sample-repository";
import { iSampleEntityDatasource } from "../../data/interfaces/sample-entity-datasource";
import {
    SampleCreateRequestModel,
    SampleResponseModel,
} from "../models/sample";

export class SampleRepositoryImpl implements SampleRepository {
    sampleDataSource: iSampleEntityDatasource;

    constructor(sampleDataSource: iSampleEntityDatasource) {
        this.sampleDataSource = sampleDataSource;
    }

    async getSample(id: number): Promise<SampleResponseModel | null> {
        try {
            const result = await this.sampleDataSource.getById(id);
            return result;
        } catch (error) {
            throw error;
        }
    }

    async createSample(
        contact: SampleCreateRequestModel
    ): Promise<SampleResponseModel | null> {
        try {
            return await this.sampleDataSource.create(contact);
        } catch (error) {
            throw error;
        }
    }
}
