import express from 'express';
import { registerUser, loginUser } from '../controllers/userController.js';

const router = express.Router();

// POST /api/users/register
router.post('/login', loginUser);
router.post('/register', registerUser);


export default router;

