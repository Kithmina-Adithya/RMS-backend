import { Router, Request, Response } from 'express';
import { LoginUseCase } from '../../domain/interfaces/use-cases/auth/login-use-case';
import { loginSchema } from '../../validations/auth';

export default function AuthRouter(loginUseCase: LoginUseCase): Router {
  const router = Router();

  router.post('/login', async (req: Request, res: Response): Promise<void> => {
    try {
      // Validate request body
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message)
        });
        return;
      }

      // Execute login use case
      const result = await loginUseCase.execute(value);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      
      // Handle specific authentication errors
      if (errorMessage.includes('Invalid email or password')) {
        res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
        return;
      }

      if (errorMessage.includes('Account is deactivated')) {
        res.status(403).json({
          success: false,
          message: 'Account is deactivated'
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  });

  return router;
}