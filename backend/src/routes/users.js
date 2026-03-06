import express from 'express';
import { getAllUsers, deleteUser, getMe } from '../controllers/userController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/me', getMe);

// Admin only routes
router.use(restrictTo('ADMIN'));

router.get('/', getAllUsers);
router.delete('/:id', deleteUser);

export default router;
