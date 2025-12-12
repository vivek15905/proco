import { Router, Router as ExpressRouter } from 'express';

import { getSignedUrl } from '../controllers/uploadController';
import { authMiddleware } from '../middleware/auth';

const router: ReturnType<typeof ExpressRouter> = Router();

router.get('/signed-url', authMiddleware, getSignedUrl);

export default router;
