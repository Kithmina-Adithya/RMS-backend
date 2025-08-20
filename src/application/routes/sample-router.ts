import express, { NextFunction } from "express";
import { Request, Response } from 'express'
import successCodes from "../../config/success.codes";
import { SuccessHttpStatusCode } from "../../config/success.http.status.codes";
import { CreateSampleUseCase } from "../../domain/interfaces/use-cases/sample/create-sample-use-case";
import { GetOneSampleUseCase } from "../../domain/interfaces/use-cases/sample/get-one-sample-use-case";
import { validateBody, validateParams } from "../middlewares/validation.middleware";
import { SampleAdd, SampleParam } from "../../validations/Sample";

export default function SamplesRouter(
    getOneSampleUseCase: GetOneSampleUseCase,
    createSampleUseCase: CreateSampleUseCase
) {
    const router = express.Router()

    router.get('/:id', validateParams(SampleParam),async (req: Request, res: Response, next:NextFunction) => {
        try {
            const Sample = await getOneSampleUseCase.execute(Number(req.params.id))
            res.status(SuccessHttpStatusCode.OK).send({
                code: SuccessHttpStatusCode.OK,
                message:successCodes.SUCCESSFULLY_DATA_RETRIVED, 
                data: Sample
            });
        } catch (err) {
            next(err)
        }
    })

    router.post('/',validateBody(SampleAdd), async (req: Request, res: Response,next:NextFunction) => {
        try {
            await createSampleUseCase.execute(req.body)
            res.status(SuccessHttpStatusCode.CREATED).send({
                code: SuccessHttpStatusCode.CREATED,
                message:successCodes.SUCCESSFULLY_DATA_ADDED, 
            });
        } catch (err) {
            next(err)
        }
    })

    return router
}