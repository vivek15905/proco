import { Router, Router as ExpressRouter } from 'express';

import { getHealth } from '../controllers/healthController';

const router: ReturnType<typeof ExpressRouter> = Router();

router.get('/', getHealth);

export default router;
