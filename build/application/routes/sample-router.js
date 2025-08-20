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
const express_1 = __importDefault(require("express"));
const success_codes_1 = __importDefault(require("../../config/success.codes"));
const success_http_status_codes_1 = require("../../config/success.http.status.codes");
const validation_middleware_1 = require("../middlewares/validation.middleware");
const Sample_1 = require("../../validations/Sample");
function SamplesRouter(getOneSampleUseCase, createSampleUseCase) {
    const router = express_1.default.Router();
    router.get('/:id', (0, validation_middleware_1.validateParams)(Sample_1.SampleParam), (req, res, next) => __awaiter(this, void 0, void 0, function* () {
        try {
            const Sample = yield getOneSampleUseCase.execute(Number(req.params.id));
            res.status(success_http_status_codes_1.SuccessHttpStatusCode.OK).send({
                code: success_http_status_codes_1.SuccessHttpStatusCode.OK,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: Sample
            });
        }
        catch (err) {
            next(err);
        }
    }));
    router.post('/', (0, validation_middleware_1.validateBody)(Sample_1.SampleAdd), (req, res, next) => __awaiter(this, void 0, void 0, function* () {
        try {
            yield createSampleUseCase.execute(req.body);
            res.status(success_http_status_codes_1.SuccessHttpStatusCode.CREATED).send({
                code: success_http_status_codes_1.SuccessHttpStatusCode.CREATED,
                message: success_codes_1.default.SUCCESSFULLY_DATA_ADDED,
            });
        }
        catch (err) {
            next(err);
        }
    }));
    return router;
}
exports.default = SamplesRouter;
