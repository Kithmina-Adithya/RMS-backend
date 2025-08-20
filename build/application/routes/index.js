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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sample_data_source_1 = require("../../data/data-sources/mysql/sample-data-source");
const sample_entity_impl_1 = __importDefault(require("../../infrastructure/mysql/sample-entity-impl"));
const sample_repository_1 = require("../../domain/repositories/sample-repository");
const express_1 = require("express");
const sample_router_1 = __importDefault(require("./sample-router"));
const get_one_sample_1 = require("../../domain/use-cases/get-one-sample");
const create_sample_1 = require("../../domain/use-cases/create-sample");
class AppRoute {
    constructor() {
        this.initializedRouter = null;
    }
    getSampleEntityDataSource() {
        return __awaiter(this, void 0, void 0, function* () {
            return new sample_data_source_1.SampleEntityDatasource(new sample_entity_impl_1.default());
        });
    }
    setRoutes() {
        return __awaiter(this, void 0, void 0, function* () {
            // During app boot
            if (this.initializedRouter) {
                console.log('already initializee');
                return this.initializedRouter;
            }
            const sampleEntityImpl = new sample_entity_impl_1.default();
            const sampleDatasource = new sample_data_source_1.SampleEntityDatasource(sampleEntityImpl);
            const sampleRepository = new sample_repository_1.SampleRepositoryImpl(sampleDatasource);
            const sampleRouter = (0, sample_router_1.default)(new get_one_sample_1.GetOneSample(sampleRepository), new create_sample_1.CreateSample(sampleRepository));
            const router = (0, express_1.Router)();
            router.get("/", (_req, res) => {
                res.send("Response from Sample Service");
            });
            router.use("/samples", sampleRouter);
            this.initializedRouter = router;
            return router;
        });
    }
}
exports.default = AppRoute;
