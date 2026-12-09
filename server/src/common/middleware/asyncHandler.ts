import { NextFunction, Response, RequestHandler } from 'express';
import { AuthenticatedRequest } from '../types';

export function asyncHandler(handler: (req: AuthenticatedRequest, res: Response) => Promise<void>): RequestHandler {
  return (req, res: Response, next: NextFunction) => {
    handler(req as AuthenticatedRequest, res).catch(next);
  };
}
