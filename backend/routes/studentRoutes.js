import express from 'express';
import {
  getSubjects,
  submitFeedback,
  getFeedbackQuestions,
  getStudentFeedbacks
} from '../controllers/studentController.js';
import { protect, student } from '../middleware/auth.js';

const router = express.Router();

router.get('/subjects/:year/:term', protect, student, getSubjects);
router.post('/feedback', protect, student, submitFeedback);
router.get('/feedback-questions', protect, student, getFeedbackQuestions);
router.get('/my-feedbacks', protect, student, getStudentFeedbacks);

export default router;