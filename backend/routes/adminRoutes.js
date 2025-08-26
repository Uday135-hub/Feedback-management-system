import express from 'express';
import {
  createUser,
  getAllUsers,
  updateUser,
  deleteUser,
  createSubject,
  getAllSubjects,
  deleteSubject
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// User management routes
router.post('/create-user', protect, admin, createUser);
router.get('/users', protect, admin, getAllUsers);
router.put('/users/:id', protect, admin, updateUser);
router.delete('/users/:id', protect, admin, deleteUser);

// Subject management routes
router.post('/create-subject', protect, admin, createSubject);
router.get('/subjects', protect, admin, getAllSubjects);
router.delete('/subjects/:id', protect, admin, deleteSubject);

export default router;