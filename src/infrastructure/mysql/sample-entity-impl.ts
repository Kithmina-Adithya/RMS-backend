import { iSampleEntityImpl } from "../interfaces/sample-entity-impl";
import {
    SampleCreateRequestModel,
    SampleResponseModel,
    SampleUpdateRequestModel,
} from "../../domain/models/sample";

// import { getManager } from 'typeorm';
import { AppDataSource } from "../connection/datasource";
import { SampleEntity } from "../entities/sample-entity";

export default class SampleEntityImpl implements iSampleEntityImpl {
    async create(
        data: SampleCreateRequestModel
    ): Promise<SampleResponseModel | null> {
        //create a sample entity
        try {
            const sample = new SampleEntity();
            sample.title = data.title;
            sample.status = "active";
            await AppDataSource.manager.save(sample);

            return {
                id: sample.id,
                title: sample.title,
                status: sample.status,
            };
        } catch (error) {
            console.log(error);
            return null;
        }
    }
    getById(id: number): Promise<SampleResponseModel | null> {
        throw new Error("Method not implemented.");
    }
}
