import Subject from '../models/Subject.js';
import Feedback from '../models/Feedback.js';

// Get subjects for student's year, branch, and term
export const getSubjects = async (req, res) => {
  try {
    const { year, term } = req.params;
    const { branch, section } = req.user;

    let query = {
      branch: branch,
      year: parseInt(year),
      term: parseInt(term)
    };

    // For MCA students, filter by section type
    if (branch === 'MCA') {
      if (section && (section.includes('Regular') || section.includes('DS'))) {
        query.sectionType = section.includes('Regular') ? 'Regular' : 'DS';
      }
    }

    const subjects = await Subject.find(query);

    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subjects', error: error.message });
  }
};

// Submit feedback
export const submitFeedback = async (req, res) => {
  try {
    const { subjectCode, responses, overallRating, comments, year, term } = req.body;
    const { userId, branch, section } = req.user;

    // Check if feedback already exists
    const existingFeedback = await Feedback.findOne({
      studentId: userId,
      subjectCode: subjectCode
    });

    if (existingFeedback) {
      return res.status(400).json({ message: 'Feedback already submitted for this subject' });
    }

    const feedback = new Feedback({
      studentId: userId,
      subjectCode,
      year,
      term,
      branch,
      section,
      responses,
      overallRating,
      comments
    });

    await feedback.save();
    res.status(201).json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting feedback', error: error.message });
  }
};

// Get feedback questions
export const getFeedbackQuestions = (req, res) => {
  const questions = [
    "The faculty explains the concepts clearly",
    "The faculty is well prepared for classes",
    "The faculty encourages student participation",
    "The faculty is available for doubt clarification",
    "The course content is relevant and up-to-date",
    "The faculty uses effective teaching methods",
    "The assignments and projects are helpful",
    "Overall satisfaction with the course"
  ];

  res.json(questions);
};

// Get student's submitted feedbacks
export const getStudentFeedbacks = async (req, res) => {
  try {
    const { userId } = req.user;

    const feedbacks = await Feedback.find({ studentId: userId });

    const enriched = await Promise.all(feedbacks.map(async fb => {
      const subject = await Subject.findOne({ subjectCode: fb.subjectCode });
      return {
        _id: fb._id,
        subjectCode: fb.subjectCode,
        subjectName: subject?.subjectName || 'Unknown',
        faculty: subject?.faculty || 'Unknown',
        overallRating: fb.overallRating,
        comments: fb.comments,
        createdAt: fb.createdAt
      };
    }));

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching feedbacks', error: error.message });
  }
};
