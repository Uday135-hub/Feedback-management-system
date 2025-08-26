import express from 'express';
import {
  getFeedbackSummary,
  getSectionPerformance,
  getSubjectFeedback,
  getFeedbackSubmissionStats,
  getDetailedSubmissionStats,
  getFeedbackAnalytics
} from '../controllers/hodController.js';
import { protect, hod } from '../middleware/auth.js';

const router = express.Router();

router.get('/feedback-summary', protect, hod, getFeedbackSummary);
router.get('/section-performance', protect, hod, getSectionPerformance);
router.get('/subject-feedback/:subjectCode', protect, hod, getSubjectFeedback);
router.get('/submission-stats', protect, hod, getFeedbackSubmissionStats);
router.get('/detailed-submission-stats', protect, hod, getDetailedSubmissionStats);
router.get('/feedback-analytics', protect, hod, getFeedbackAnalytics);

export default router;