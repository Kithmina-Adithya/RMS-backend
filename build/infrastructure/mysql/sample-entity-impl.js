"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
// import { getManager } from 'typeorm';
const datasource_1 = require("../connection/datasource");
const sample_entity_1 = require("../entities/sample-entity");
class SampleEntityImpl {
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            //create a sample entity
            try {
                const sample = new sample_entity_1.SampleEntity();
                sample.title = data.title;
                sample.status = "active";
                yield datasource_1.AppDataSource.manager.save(sample);
                return {
                    id: sample.id,
                    title: sample.title,
                    status: sample.status,
                };
            }
            catch (error) {
                console.log(error);
                return null;
            }
        });
    }
    getById(id) {
        throw new Error("Method not implemented.");
    }
}
exports.default = SampleEntityImpl;
