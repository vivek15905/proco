import { Router, Router as ExpressRouter } from 'express';

import { register, login, refreshToken, logout, getProfile } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';

const router: ReturnType<typeof ExpressRouter> = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/logout', authMiddleware, logout);
router.get('/profile', authMiddleware, getProfile);

export default router;
