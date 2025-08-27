import express, { Router }  from "express";
import { Request, Response } from "express";
import { FeatureRepositoryImpl } from "../../domain/repositories/feature-repository";
import { FeatureDataSourceImpl } from "../../data/data-sources/postgresql/feature-data-source";
import { GetFeaturesByRole } from "../../domain/use-cases/feature_use_cases/get-feature-by-role";
import { AssignFeaturesToRole } from "../../domain/use-cases/feature_use_cases/assign-feature-to-role";
import { GetAllFeatures } from "../../domain/use-cases/feature_use_cases/get-all-features";


export default function FeatureRouter(
    getFeaturesUseCase: GetFeaturesByRole,
    assignFeaturesUseCase: AssignFeaturesToRole,
    getAllFeaturesUseCase: GetAllFeatures
): Router {
    const router = express.Router();

    // // initialize dependencies
    // const featureDataSource = new FeatureDataSourceImpl();
    // const featureRepository = new FeatureRepositoryImpl(featureDataSource);

    // const getFeaturesByRole = new GetFeaturesByRole(featureRepository);
    // const assignFeaturesToRole = new AssignFeaturesToRole(featureRepository);
    // const getAllFeatures = new GetAllFeatures(featureRepository);

    // GET /features - Get all features
    // should change to '/'
    router.get('/features', async (req, res) => {
        try {
            const result = await getAllFeaturesUseCase.execute();
            
            if (result.success) {
                res.status(200).json(result);
            } else {
                res.status(400).json(result);
            }
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    });

    // GET /feature/role/:roleId - Get features by role ID
    router.get('/role/:roleId', async (req, res) => {
        try {
            const roleId = parseInt(req.params.roleId);
            
            if (isNaN(roleId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid role ID'
                });
            }

            const result = await getFeaturesUseCase.execute({ roleId });

            if (result.success) {
                res.status(200).json(result);
            } else {
                res.status(400).json(result);
            }
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    });

    // POST /features/assign - Assign features to role
    router.post('/assign', async (req, res) => {
        try {
            const { roleId, featureIds } = req.body;

            if (!roleId || !featureIds || !Array.isArray(featureIds)) {
                return res.status(400).json({
                    success: false,
                    message: 'Role ID and feature IDs array are required'
                });
                
            }

            // validate that all featureIds are numbers
            const validateFeatureIds = featureIds.every(id => !isNaN(parseInt(id)));
            if (!validateFeatureIds) {
                return res.status(400).json({
                    success: false,
                    message: 'All feature IDs must be numbers'
                });
            }

            const result = await assignFeaturesUseCase.execute({
                roleId: parseInt(roleId),
                featureIds: featureIds.map((id: any) => parseInt(id))
            });
            
            if (result.success) {
                res.status(200).json(result);
            } else {
                res.status(400).json(result);
            }
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    });

    return router;
}