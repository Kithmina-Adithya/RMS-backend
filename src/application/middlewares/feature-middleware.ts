import { Request, Response, NextFunction } from 'express';
import { FeatureRepositoryImpl } from '../../domain/repositories/feature-repository';
import { FeatureDataSourceImpl } from '../../data/data-sources/postgresql/feature-data-source';
import { ErrorHttpStatusCode } from '../../config/error.http.status.codes';

export const checkFeatureAccess = (requiredFeatureId: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Get userId from decoded token (set by authenticateToken middleware)
      const userId = req.user?.userId;

      if (!userId) {
        res.status(ErrorHttpStatusCode.UNAUTHORIZED).json({
          success: false,
          message: 'User not authenticated'
        });
        return;
      }

      // Initialize feature repository
      const featureDataSource = new FeatureDataSourceImpl();
      const featureRepository = new FeatureRepositoryImpl(featureDataSource);

      // Get user's features
      const userFeatures = await featureRepository.getFeaturesByUserId(userId);
      
      // Check if user has the required feature
      const hasAccess = userFeatures.some(feature => feature.feature_id === requiredFeatureId);

      if (!hasAccess) {
        res.status(ErrorHttpStatusCode.FORBIDDEN).json({
          success: false,
          message: `Access denied. Required feature: ${requiredFeatureId}`
        });
        return;
      }

      // User has access, proceed to next middleware/route handler
      next();
    } catch (error: any) {
      res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Error checking feature access'
      });
    }
  };
};