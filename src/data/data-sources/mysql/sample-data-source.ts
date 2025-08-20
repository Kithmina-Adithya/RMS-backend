import { iSampleEntityDatasource } from "../../interfaces/sample-entity-datasource";
import { iSampleEntityImpl } from "../../../infrastructure/interfaces/sample-entity-impl";

import {
    SampleCreateRequestModel,
    SampleResponseModel,
    SampleUpdateRequestModel,
} from "../../../domain/models/sample";

export class SampleEntityDatasource implements iSampleEntityDatasource {
    private db: iSampleEntityImpl;

    constructor(db: iSampleEntityImpl) {
        this.db = db;
    }

    async create(
        data: SampleCreateRequestModel
    ): Promise<SampleResponseModel | null> {
        try {
            return await this.db.create(data);
        } catch (error) {
            throw error;
        }
    }

    async getById(id: number): Promise<SampleResponseModel | null> {
        try {
            const result = await this.db.getById(id);
            return result;
        } catch (error) {
            throw error;
        }
    }
}
