import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './FeedbackForm.css';

function FeedbackForm({ subject, user, onBack, onSubmitted }) {
  const [questions, setQuestions] = useState([]);
  const [responses, setResponses] = useState({});
  const [overallRating, setOverallRating] = useState(5);
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await api.get('/student/feedback-questions');
      setQuestions(response.data);
      
      // Initialize responses
      const initialResponses = {};
      response.data.forEach((question, index) => {
        initialResponses[index] = { question, rating: 5 };
      });
      setResponses(initialResponses);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const handleRatingChange = (questionIndex, rating) => {
    setResponses(prev => ({
      ...prev,
      [questionIndex]: {
        ...prev[questionIndex],
        rating: parseInt(rating)
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const feedbackData = {
        subjectCode: subject.subjectCode,
        responses: Object.values(responses),
        overallRating,
        comments,
        year: subject.year,
        term: subject.term
      };

      await api.post('/student/feedback', feedbackData);
      alert('Feedback submitted successfully!');
      onSubmitted();
    } catch (error) {
      alert(error.response?.data?.message || 'Error submitting feedback');
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (currentRating, onChange) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            className={`star ${star <= currentRating ? 'active' : ''}`}
            onClick={() => onChange(star)}
          >
            <i className="bi bi-star-fill"></i>
          </button>
        ))}
        <span className="rating-text">({currentRating}/5)</span>
      </div>
    );
  };

  return (
    <div className="feedback-form-container">
      <div className="feedback-header">
        <button className="back-btn" onClick={onBack}>
          <i className="bi bi-arrow-left"></i> Back to Subjects
        </button>
        <div className="subject-info">
          <h2>{subject.subjectName}</h2>
          <p><strong>Faculty:</strong> {subject.faculty}</p>
          <p><strong>Subject Code:</strong> {subject.subjectCode}</p>
        </div>
      </div>

      <div className="feedback-form-card">
        <h3>Course Feedback Form</h3>
        <p className="form-description">
          Please rate each aspect of the course on a scale of 1-5 stars, where 5 is excellent and 1 is poor.
        </p>

        <form onSubmit={handleSubmit} className="feedback-form">
          <div className="questions-section">
            {questions.map((question, index) => (
              <div key={index} className="question-item">
                <label className="question-label">
                  {index + 1}. {question}
                </label>
                {renderStars(
                  responses[index]?.rating || 5,
                  (rating) => handleRatingChange(index, rating)
                )}
              </div>
            ))}
          </div>

          <div className="overall-rating-section">
            <label className="question-label">
              Overall Rating for this Course:
            </label>
            {renderStars(overallRating, setOverallRating)}
          </div>

          <div className="comments-section">
            <label htmlFor="comments" className="question-label">
              Additional Comments (Optional):
            </label>
            <textarea
              id="comments"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Share any additional thoughts about the course..."
              rows={4}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onBack}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-btn"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FeedbackForm;