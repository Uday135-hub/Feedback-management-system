import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaUsers, 
  FaChartBar, 
  FaClipboardList, 
  FaUserGraduate,
  FaChalkboardTeacher,
  FaSignOutAlt
} from 'react-icons/fa';
import api from '../services/api';
import FacultyAnalyticsPieChart from './FacultyAnalyticsPieChart';
import Footer from './Footer';
import { generateDetailedSubmissionPDF } from '../utils/pdfGenerator';
import './HodDashboard.css';

function HodDashboard({ user, onLogout }) {
  const [feedbackSummary, setFeedbackSummary] = useState([]);
  const [sectionPerformance, setSectionPerformance] = useState([]);
  const [submissionStats, setSubmissionStats] = useState([]);
  const [detailedStats, setDetailedStats] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [activeTab, setActiveTab] = useState('summary');
  const [loading, setLoading] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [subjectFeedback, setSubjectFeedback] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [showDetailedModal, setShowDetailedModal] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  useEffect(() => {
    fetchFeedbackSummary();
    fetchSectionPerformance();
    fetchSubmissionStats();
  }, []);

  // Fetch analytics data when filters change
  useEffect(() => {
    if (activeTab === 'analytics' && selectedYear && selectedTerm && selectedSection) {
      fetchAnalyticsData();
    }
  }, [selectedYear, selectedTerm, selectedSection, activeTab]);

  const fetchFeedbackSummary = async () => {
    setLoading(true);
    try {
      const response = await api.get('/hod/feedback-summary');
      setFeedbackSummary(response.data);
    } catch (error) {
      console.error('Error fetching feedback summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSectionPerformance = async () => {
    try {
      const response = await api.get('/hod/section-performance');
      setSectionPerformance(response.data);
    } catch (error) {
      console.error('Error fetching section performance:', error);
    }
  };

  const fetchSubjectFeedback = async (subjectCode) => {
    try {
      const response = await api.get(`/hod/subject-feedback/${subjectCode}`);
      setSubjectFeedback(response.data);
      setSelectedSubject(subjectCode);
    } catch (error) {
      console.error('Error fetching subject feedback:', error);
    }
  };

  const fetchSubmissionStats = async () => {
    try {
      const params = {};
      if (selectedYear) params.year = selectedYear;
      if (selectedTerm) params.term = selectedTerm;
      
      const response = await api.get('/hod/submission-stats', { params });
      setSubmissionStats(response.data);
    } catch (error) {
      console.error('Error fetching submission statistics:', error);
    }
  };

  // Fetch submission stats when filters change
  useEffect(() => {
    if (activeTab === 'submissions') {
      fetchSubmissionStats();
    }
  }, [selectedYear, selectedTerm, activeTab]);

  const fetchDetailedStats = async (year, term, section) => {
    try {
      setLoading(true);
      const params = {};
      if (year) params.year = year;
      if (term) params.term = term;
      if (section) params.section = section;
      
      const response = await api.get('/hod/detailed-submission-stats', { params });
      setDetailedStats(response.data);
      setShowDetailedModal(true);
    } catch (error) {
      console.error('Error fetching detailed submission statistics:', error);
      alert('Error fetching detailed statistics');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const params = {
        year: selectedYear,
        term: selectedTerm,
        section: selectedSection
      };
      
      const response = await api.get('/hod/feedback-analytics', { params });
      setAnalyticsData(response.data);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      alert('Error fetching analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSubmissionPDF = async () => {
    try {
      setIsGeneratingPDF(true);
      const filename = await generateDetailedSubmissionPDF(
        detailedStats,
        {
          year: selectedYear,
          term: selectedTerm,
          section: selectedSection,
          branch: user?.branch
        }
      );
      console.log('PDF generated successfully:', filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return '#10b981'; // Green
    if (rating >= 3.5) return '#f59e0b'; // Yellow
    if (rating >= 2.5) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  const getRatingLabel = (rating) => {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 3.5) return 'Good';
    if (rating >= 2.5) return 'Average';
    return 'Needs Improvement';
  };

  const getRatingClass = (rating) => {
    if (rating >= 4.5) return 'excellent';
    if (rating >= 3.5) return 'good';
    if (rating >= 2.5) return 'average';
    return 'poor';
  };

  return (
    <motion.div 
      className="hod-dashboard"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <nav className="hod-navbar">
        <div className="navbar-content">
          <motion.span 
            className="navbar-brand"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <FaUserGraduate /> HOD Dashboard
          </motion.span>
          <div className="navbar-actions">
            <span className="user-info">Welcome, {user.name}</span>
            <motion.button 
              className="logout-btn" 
              onClick={onLogout}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FaSignOutAlt /> Logout
            </motion.button>
          </div>
        </div>
      </nav>

      <div className="hod-content">
        <motion.div 
          className="dashboard-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h1>Feedback Analytics</h1>
          <p>Monitor and analyze student feedback for {user.branch} department</p>
        </motion.div>

        <motion.div 
          className="dashboard-tabs"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <motion.button 
            className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
            onClick={() => setActiveTab('summary')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <FaChartBar /> Subject Summary
          </motion.button>
          <motion.button 
            className={`tab-btn ${activeTab === 'sections' ? 'active' : ''}`}
            onClick={() => setActiveTab('sections')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <FaUsers /> Section Performance
          </motion.button>
          <motion.button 
            className={`tab-btn ${activeTab === 'submissions' ? 'active' : ''}`}
            onClick={() => setActiveTab('submissions')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <FaClipboardList /> Submission Stats
          </motion.button>
          <motion.button 
            className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <FaChalkboardTeacher /> Analytics
          </motion.button>
        </motion.div>

        {activeTab === 'summary' && (
          <div className="summary-section">
            <h2>Subject-wise Feedback Summary</h2>
            {loading ? (
              <div className="loading">Loading feedback data...</div>
            ) : (
              <div className="summary-grid">
                {feedbackSummary.length === 0 ? (
                  <div className="no-data">
                    <i className="bi bi-clipboard-data"></i>
                    <p>No feedback data available yet.</p>
                  </div>
                ) : (
                  feedbackSummary.map((item, index) => (
                    <div key={index} className="summary-card">
                      <div className="card-header">
                        <h3>{item.subjectName}</h3>
                        <span className="subject-code">{item.subjectCode}</span>
                      </div>
                      <div className="card-body">
                        <div className="rating-display">
                          <div 
                            className="rating-circle"
                            style={{ backgroundColor: getRatingColor(item.averageRating) }}
                          >
                            {item.averageRating}
                          </div>
                          <div className="rating-info">
                            <span className="rating-label">
                              {getRatingLabel(item.averageRating)}
                            </span>
                            <span className="response-count">
                              {item.totalResponses} responses
                            </span>
                          </div>
                        </div>
                        <div className="card-details">
                          <span>Year {item.year} | Term {item.term}</span>
                          <span>Section: {item.section}</span>
                        </div>
                      </div>
                      <button 
                        className="view-details-btn"
                        onClick={() => fetchSubjectFeedback(item.subjectCode)}
                      >
                        View Details
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'sections' && (
          <div className="sections-section">
            <h2>Section-wise Performance</h2>
            <div className="sections-grid">
              {sectionPerformance.map((section, index) => (
                <div key={index} className="section-card">
                  <div className="section-header">
                    <h3>{section.section}</h3>
                    <span className="year-badge">Year {section.year}</span>
                  </div>
                  <div className="section-stats">
                    <div className="stat-item">
                      <span className="stat-label">Average Rating</span>
                      <span 
                        className="stat-value"
                        style={{ color: getRatingColor(section.averageRating) }}
                      >
                        {section.averageRating}/5
                      </span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Total Subjects</span>
                      <span className="stat-value">{section.totalSubjects}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Total Responses</span>
                      <span className="stat-value">{section.totalResponses}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'submissions' && (
          <div className="submissions-section">
            <div className="section-header">
              <h2>Feedback Submission Statistics</h2>
              <div className="filters">
                <select
                  value={selectedYear}
                  onChange={e => setSelectedYear(e.target.value)}
                >
                  <option value="">All Years</option>
                  <option value="1">Year 1</option>
                  <option value="2">Year 2</option>
                </select>
                <select
                  value={selectedTerm}
                  onChange={e => setSelectedTerm(e.target.value)}
                >
                  <option value="">All Terms</option>
                  <option value="1">Term 1</option>
                  <option value="2">Term 2</option>
                  <option value="3">Term 3</option>
                  <option value="4">Term 4</option>
                </select>
              </div>
            </div>

            <div className="submissions-grid">
              {submissionStats.length === 0 ? (
                <div className="no-data">
                  <i className="bi bi-clipboard-data"></i>
                  <p>No submission data available.</p>
                </div>
              ) : (
                submissionStats.map((sectionData, index) => (
                  <div key={index} className="submission-card">
                    <div className="card-header">
                      <h3>{sectionData.section}</h3>
                      <span className="year-badge">Year {sectionData.year}</span>
                      <span className="total-students">
                        Total Students: {sectionData.totalStudents}
                      </span>
                    </div>
                    
                    <div className="terms-grid">
                      {sectionData.termStats.map((termData, termIndex) => {
                        if (selectedTerm && termData.term !== parseInt(selectedTerm)) {
                          return null;
                        }
                        
                        return (
                          <div key={termIndex} className="term-stats">
                            <h4>Term {termData.term}</h4>
                            <div className="stats-row">
                              <div className="stat-box submitted">
                                <div className="stat-number">{termData.submittedCount}</div>
                                <div className="stat-label">Submitted</div>
                              </div>
                              <div className="stat-box not-submitted">
                                <div className="stat-number">{termData.notSubmittedCount}</div>
                                <div className="stat-label">Not Submitted</div>
                              </div>
                              <div className="stat-box percentage">
                                <div className="stat-number">{termData.submissionPercentage}%</div>
                                <div className="stat-label">Completion</div>
                              </div>
                            </div>
                            <div className="progress-bar">
                              <div 
                                className="progress-fill"
                                style={{ width: `${termData.submissionPercentage}%` }}
                              ></div>
                            </div>
                            <button 
                              className="detailed-btn"
                              onClick={() => fetchDetailedStats(sectionData.year, termData.term, sectionData.section)}
                            >
                              View Details
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="analytics-section">
            <div className="section-header">
              <h2>Faculty Feedback Analytics</h2>
              <div className="analytics-filters">
                <select
                  value={selectedYear}
                  onChange={e => setSelectedYear(e.target.value)}
                  required
                >
                  <option value="">Select Year</option>
                  <option value="1">Year 1</option>
                  <option value="2">Year 2</option>
                </select>
                <select
                  value={selectedTerm}
                  onChange={e => setSelectedTerm(e.target.value)}
                  required
                >
                  <option value="">Select Term</option>
                  <option value="1">Term 1</option>
                  <option value="2">Term 2</option>
                  <option value="3">Term 3</option>
                  <option value="4">Term 4</option>
                </select>
                <select
                  value={selectedSection}
                  onChange={e => setSelectedSection(e.target.value)}
                  required
                >
                  <option value="">Select Section</option>
                  <option value="Regular A">Regular A</option>
                  <option value="Regular B">Regular B</option>
                  <option value="DS A">DS A</option>
                  <option value="DS B">DS B</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="loading">Loading analytics data...</div>
            ) : analyticsData ? (
              <div className="analytics-content">
                <div className="analytics-summary">
                  <div className="summary-cards">
                    <div className="summary-card">
                      <h3>Total Faculties</h3>
                      <span className="summary-number">{analyticsData.summary.totalFaculties}</span>
                    </div>
                    <div className="summary-card">
                      <h3>Total Responses</h3>
                      <span className="summary-number">{analyticsData.summary.totalResponses}</span>
                    </div>
                    <div className="summary-card">
                      <h3>Average Rating</h3>
                      <span className="summary-number">{analyticsData.summary.averageRating}/5</span>
                    </div>
                  </div>

                  {analyticsData.summary.highestRated && (
                    <div className="rating-highlights">
                      <div className="highlight-card highest">
                        <h4>🏆 Highest Rated Faculty</h4>
                        <p><strong>{analyticsData.summary.highestRated.faculty}</strong></p>
                        <p>Rating: {analyticsData.summary.highestRated.overallAverageRating}/5</p>
                        <p>Responses: {analyticsData.summary.highestRated.totalResponses}</p>
                      </div>
                      {analyticsData.summary.lowestRated && analyticsData.summary.totalFaculties > 1 && (
                        <div className="highlight-card lowest">
                          <h4>📈 Needs Improvement</h4>
                          <p><strong>{analyticsData.summary.lowestRated.faculty}</strong></p>
                          <p>Rating: {analyticsData.summary.lowestRated.overallAverageRating}/5</p>
                          <p>Responses: {analyticsData.summary.lowestRated.totalResponses}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="faculty-analytics-grid">
                  {analyticsData.facultyAnalytics.map((faculty, index) => (
                    <div key={index} className="faculty-card">
                      <div className="faculty-header">
                        <h3>{faculty.faculty}</h3>
                        <div className="faculty-badges">
                          <span className="rank-badge">#{faculty.rank}</span>
                          <span className={`rating-badge ${getRatingClass(faculty.overallAverageRating)}`}>
                            {faculty.overallAverageRating}/5
                          </span>
                        </div>
                      </div>
                      
                      <div className="faculty-stats">
                        <div className="stat-item">
                          <span className="stat-label">Total Responses</span>
                          <span className="stat-value">{faculty.totalResponses}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">Response Share</span>
                          <span className="stat-value">{faculty.responsePercentage}%</span>
                        </div>
                      </div>

                      <div className="subjects-taught">
                        <h4>Subjects ({faculty.subjects.length})</h4>
                        <div className="subjects-list">
                          {faculty.subjects.map((subject, subIndex) => (
                            <div key={subIndex} className="subject-item">
                              <span className="subject-name">{subject.subjectName}</span>
                              <span className={`subject-rating ${getRatingClass(subject.averageRating)}`}>
                                {subject.averageRating}/5
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Faculty Analytics Pie Chart */}
                <FacultyAnalyticsPieChart 
                  analyticsData={analyticsData} 
                  submissionStats={detailedStats}
                  filters={{
                    year: selectedYear,
                    term: selectedTerm,
                    section: selectedSection,
                    branch: user?.branch
                  }}
                />
              </div>
            ) : (
              <div className="no-data">
                <i className="bi bi-bar-chart"></i>
                <p>Select Year, Term, and Section to view analytics.</p>
              </div>
            )}
          </div>
        )}

        {selectedSubject && (
          <div className="modal-overlay" onClick={() => setSelectedSubject(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Detailed Feedback - {selectedSubject}</h3>
                <button 
                  className="close-btn"
                  onClick={() => setSelectedSubject(null)}
                >
                  <i className="bi bi-x"></i>
                </button>
              </div>
              <div className="modal-body">
                {subjectFeedback.length === 0 ? (
                  <p>No feedback available for this subject.</p>
                ) : (
                  <div className="feedback-list">
                    {subjectFeedback.map((feedback, index) => (
                      <div key={index} className="feedback-item">
                        <div className="feedback-header">
                          <span className="rating">Rating: {feedback.overallRating}/5</span>
                          <span className="section">Section: {feedback.section}</span>
                        </div>
                        {feedback.comments && (
                          <div className="feedback-comments">
                            <strong>Comments:</strong> {feedback.comments}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {showDetailedModal && detailedStats && (
          <div className="modal-overlay" onClick={() => setShowDetailedModal(false)}>
            <div className="detailed-modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Detailed Submission Statistics</h3>
                <div className="modal-header-buttons">
                  <button 
                    className="download-pdf-btn"
                    onClick={handleDownloadSubmissionPDF}
                    disabled={isGeneratingPDF}
                    title="Download Submission Report as PDF"
                  >
                    <i className={`bi ${isGeneratingPDF ? 'bi-arrow-repeat spin' : 'bi-file-earmark-pdf'}`}></i>
                    {isGeneratingPDF ? 'Generating...' : 'Download PDF'}
                  </button>
                  <button 
                    className="close-btn"
                    onClick={() => setShowDetailedModal(false)}
                  >
                    <i className="bi bi-x"></i>
                  </button>
                </div>
              </div>
              
              <div className="modal-body">
                <div className="overall-stats">
                  <h4>Overall Statistics</h4>
                  <div className="overall-grid">
                    <div className="overall-item">
                      <span className="label">Total Students:</span>
                      <span className="value">{detailedStats.overallStats.totalStudents}</span>
                    </div>
                    <div className="overall-item">
                      <span className="label">Total Subjects:</span>
                      <span className="value">{detailedStats.overallStats.totalSubjects}</span>
                    </div>
                    <div className="overall-item">
                      <span className="label">Total Submissions:</span>
                      <span className="value">{detailedStats.overallStats.totalActualSubmissions}</span>
                    </div>
                    <div className="overall-item">
                      <span className="label">Completion Rate:</span>
                      <span className="value">{detailedStats.overallStats.overallCompletionPercentage}%</span>
                    </div>
                  </div>
                </div>

                <div className="students-table-container">
                  <h4>Student-wise Submission Details</h4>
                  <table className="students-table">
                    <thead>
                      <tr>
                        <th>Roll No</th>
                        <th>Name</th>
                        <th>Section</th>
                        <th>Submitted</th>
                        <th>Not Submitted</th>
                        <th>Completion %</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailedStats.studentStats.map((student, index) => (
                        <tr key={index}>
                          <td>{student.rollNo}</td>
                          <td>{student.name}</td>
                          <td>{student.section}</td>
                          <td className="submitted-count">{student.submittedCount}</td>
                          <td className="not-submitted-count">{student.notSubmittedCount}</td>
                          <td>
                            <span className={`completion-badge ${student.completionPercentage === 100 ? 'complete' : student.completionPercentage >= 50 ? 'partial' : 'low'}`}>
                              {student.completionPercentage}%
                            </span>
                          </td>
                          <td>
                            <details className="subject-details">
                              <summary>View Subjects</summary>
                              <div className="subject-breakdown">
                                {student.submittedSubjects.length > 0 && (
                                  <div className="submitted-subjects">
                                    <h5>✅ Submitted ({student.submittedSubjects.length})</h5>
                                    <ul>
                                      {student.submittedSubjects.map((subject, subIndex) => (
                                        <li key={subIndex} className="submitted">
                                          {subject.subjectName}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                {student.notSubmittedSubjects.length > 0 && (
                                  <div className="not-submitted-subjects">
                                    <h5>❌ Not Submitted ({student.notSubmittedSubjects.length})</h5>
                                    <ul>
                                      {student.notSubmittedSubjects.map((subject, subIndex) => (
                                        <li key={subIndex} className="not-submitted">
                                          {subject.subjectName}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </details>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="modal-actions">
                  <button 
                    className="download-pdf-btn"
                    onClick={handleDownloadSubmissionPDF}
                  >
                    <i className="bi bi-file-earmark-pdf"></i> Download PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </motion.div>
  );
}

export default HodDashboard;