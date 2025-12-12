import { Request, Response, NextFunction } from 'express';

import { AppError } from '../middleware/errorHandler';
import { UploadService } from '../services/uploadService';

const uploadService = new UploadService();

export async function getSignedUrl(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new AppError(401, 'User not authenticated');
    }

    const { fileType, contentType } = req.query;

    if (!fileType || !contentType) {
      throw new AppError(400, 'File type and content type are required');
    }

    if (fileType !== 'avatar' && fileType !== 'resume') {
      throw new AppError(400, 'Invalid file type');
    }

    const key = uploadService.generateS3Key(req.user.userId, fileType as 'avatar' | 'resume');
    const signedUrl = await uploadService.generateSignedUrl(key, contentType as string, 3600);

    res.json({ signedUrl, key });
  } catch (error) {
    next(error);
  }
}
