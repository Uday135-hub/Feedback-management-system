import React, { useState, useEffect } from 'react';
import api from '../services/api';
import FeedbackForm from './FeedbackForm';
import './StudentDashboard.css';

function StudentDashboard({ user, onLogout }) {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedYear, setSelectedYear] = useState(user.year || 1);
  const [selectedTerm, setSelectedTerm] = useState(1);
  const [myFeedbacks, setMyFeedbacks] = useState([]);
  const [activeTab, setActiveTab] = useState('subjects');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSubjects();
    fetchMyFeedbacks();
  }, [selectedYear, selectedTerm]);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/student/subjects/${selectedYear}/${selectedTerm}`);
      setSubjects(response.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyFeedbacks = async () => {
    try {
      const response = await api.get('/student/my-feedbacks');
      setMyFeedbacks(response.data);
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
    }
  };

  const handleFeedbackSubmitted = () => {
    setSelectedSubject(null);
    fetchMyFeedbacks();
    fetchSubjects();
  };

  const isSubmitted = (subjectCode) => {
    return myFeedbacks.some(feedback => feedback.subjectCode === subjectCode);
  };

  if (selectedSubject) {
    return (
      <FeedbackForm
        subject={selectedSubject}
        user={user}
        onBack={() => setSelectedSubject(null)}
        onSubmitted={handleFeedbackSubmitted}
      />
    );
  }

  return (
    <div className="student-dashboard">
      <nav className="student-navbar">
        <div className="navbar-content">
          <span className="navbar-brand">
            <i className="bi bi-mortarboard"></i> Student Dashboard
          </span>
          <div className="navbar-actions">
            <span className="user-info">Welcome, {user.name}</span>
            <button onClick={onLogout} className="logout-btn">
              <i className="bi bi-box-arrow-right"></i> Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="student-content">
        <div className="dashboard-header">
          <h1>Feedback Management</h1>
          <div className="student-details">
            <span><strong>Branch:</strong> {user.branch}</span>
            <span><strong>Year:</strong> {user.year}</span>
            <span><strong>Section:</strong> {user.section}</span>
          </div>
        </div>

        <div className="dashboard-tabs">
          <button 
            className={`tab-btn ${activeTab === 'subjects' ? 'active' : ''}`}
            onClick={() => setActiveTab('subjects')}
          >
            <i className="bi bi-journal-text"></i> Give Feedback
          </button>
          <button 
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <i className="bi bi-clock-history"></i> My Feedbacks
          </button>
        </div>

        {activeTab === 'subjects' && (
          <div className="subjects-section">
            <div className="filters">
              <div className="filter-group">
                <label>Year:</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Term:</label>
                <select
                  value={selectedTerm}
                  onChange={(e) => setSelectedTerm(parseInt(e.target.value))}
                >
                  <option value={1}>Term 1</option>
                  <option value={2}>Term 2</option>
                  <option value={3}>Term 3</option>
                  <option value={4}>Term 4</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="loading">Loading subjects...</div>
            ) : (
              <div className="subjects-grid">
                {subjects.length === 0 ? (
                  <div className="no-subjects">
                    <i className="bi bi-journal-x"></i>
                    <p>No subjects found for the selected year and term.</p>
                  </div>
                ) : (
                  subjects.map(subject => (
                    <div key={subject._id} className="subject-card">
                      <div className="subject-header">
                        <h3>{subject.subjectName}</h3>
                        <span className="subject-code">{subject.subjectCode}</span>
                      </div>
                      <div className="subject-details">
                        <p><strong>Faculty:</strong> {subject.faculty}</p>
                        <p><strong>Year:</strong> {subject.year} | <strong>Term:</strong> {subject.term}</p>
                      </div>
                      <div className="subject-actions">
                        {isSubmitted(subject.subjectCode) ? (
                          <div className="submitted-badge">
                            <i className="bi bi-check-circle"></i>
                            Feedback Submitted
                          </div>
                        ) : (
                          <button
                            className="feedback-btn"
                            onClick={() => setSelectedSubject(subject)}
                          >
                            <i className="bi bi-chat-square-text"></i>
                            Give Feedback
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-section">
            <h2>My Submitted Feedbacks</h2>
            {myFeedbacks.length === 0 ? (
              <div className="no-feedbacks">
                <i className="bi bi-chat-square-dots"></i>
                <p>You haven't submitted any feedback yet.</p>
              </div>
            ) : (
              <div className="feedbacks-list">
                {myFeedbacks.map(feedback => (
                  <div key={feedback._id} className="feedback-item">
                    <div className="feedback-header">
                          <h4>{feedback.subjectName} ({feedback.subjectCode})</h4>
                            <span className="feedback-date">
                                {new Date(feedback.createdAt).toLocaleDateString()}
                                </span>
                                   </div>
                            <div className="feedback-details">
                            <p><strong>Faculty:</strong> {feedback.faculty}</p>
                             <p><strong>Overall Rating:</strong> {feedback.overallRating}/5</p>
                           {feedback.comments && (
                           <p><strong>Comments:</strong> {feedback.comments}</p>
                        )}
    </div>
  </div>
))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;