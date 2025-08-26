import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './AdminDashboard.css';

const MCA_SECTIONS = ['Regular A', 'Regular B', 'DS A', 'DS B'];
const MBA_SECTIONS = ['Section 1', 'Section 2', 'Section 3', 'Section 4'];

function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [newUser, setNewUser] = useState({
    userId: '',
    rollNo: '',
    password: '',
    name: '',
    role: 'student',
    branch: '',
    year: '',
    section: '',
    department: ''
  });
  const [newSubject, setNewSubject] = useState({
    subjectName: '',
    branch: '',
    year: '',
    term: '',
    faculty: '',
    sectionType: ''
  });
  const [userFilters, setUserFilters] = useState({ branch: '', year: '', section: '', recent: false });
  const [subjectFilters, setSubjectFilters] = useState({ branch: '', year: '', term: '', sectionType: '' });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showExistingUsers, setShowExistingUsers] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchSubjects();
  }, []);

  const fetchUsers = async () => {
    try {
      const params = {};
      if (userFilters.branch) params.branch = userFilters.branch;
      if (userFilters.year) params.year = userFilters.year;
      if (userFilters.section) params.section = userFilters.section;
      if (userFilters.recent) params.recent = 'true';
      const response = await api.get('/admin/users', { params });
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const params = {};
      if (subjectFilters.branch) params.branch = subjectFilters.branch;
      if (subjectFilters.year) params.year = subjectFilters.year;
      if (subjectFilters.term) params.term = subjectFilters.term;
      if (subjectFilters.sectionType) params.sectionType = subjectFilters.sectionType;
      const response = await api.get('/admin/subjects', { params });
      setSubjects(response.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/create-user', newUser);
      setNewUser({
        userId: '',
        rollNo: '',
        password: '',
        name: '',
        role: 'student',
        branch: '',
        year: '',
        section: '',
        department: ''
      });
      fetchUsers();
      alert('User created successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating user');
    }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    try {
      const subjectToSend = {
        ...newSubject,
        year: newSubject.year ? Number(newSubject.year) : '',
        term: newSubject.term ? Number(newSubject.term) : ''
      };
      await api.post('/admin/create-subject', subjectToSend);
      setNewSubject({
        subjectName: '',
        branch: '',
        year: '',
        term: '',
        faculty: '',
        sectionType: ''
      });
      fetchSubjects();
      alert('Subject created successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating subject');
    }
  };

  const getSectionOptions = () => {
    if (newUser.branch === 'MCA') return MCA_SECTIONS;
    if (newUser.branch === 'MBA') return MBA_SECTIONS;
    return [];
  };

  useEffect(() => {
    fetchUsers();
  }, [userFilters]);

  useEffect(() => {
    fetchSubjects();
  }, [subjectFilters]);

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      fetchUsers();
      alert('User deleted successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting user');
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    if (!window.confirm('Are you sure you want to remove this subject?')) return;
    try {
      await api.delete(`/admin/subjects/${subjectId}`);
      fetchSubjects();
      alert('Subject removed successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error removing subject');
    }
  };

  return (
    <div className="admin-dashboard">
      <nav className="admin-navbar">
        <div className="navbar-content">
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(true)}
          >
            <i className="bi bi-list"></i>
          </button>
          <span className="navbar-brand">
            <i className="bi bi-clipboard-data"></i> Feedback Management System
          </span>
        </div>
      </nav>

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}>
          <div className="sidebar" onClick={e => e.stopPropagation()}>
            <div className="sidebar-header">
              <h5><i className="bi bi-person-circle"></i> Admin Details</h5>
              <button className="close-btn" onClick={() => setSidebarOpen(false)}>
                <i className="bi bi-x"></i>
              </button>
            </div>
            <div className="sidebar-body">
              <div className="admin-info">
                <div className="info-item">{user.name}</div>
                <div className="info-item"><i className="bi bi-person-badge"></i> {user.userId}</div>
              </div>
              <button 
                className="sidebar-btn primary"
                onClick={() => { setShowExistingUsers(true); setSidebarOpen(false); setActiveTab(''); }}
              >
                <i className="bi bi-people"></i> Existing Users
              </button>
              <button onClick={onLogout} className="sidebar-btn danger">
                <i className="bi bi-box-arrow-right"></i> Logout
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="admin-content">
        {showExistingUsers ? (
          <div className="users-section">
            <div className="section-header">
              <h2>Existing Users</h2>
              <button className="back-btn" onClick={() => setShowExistingUsers(false)}>
                <i className="bi bi-arrow-left"></i> Back
              </button>
            </div>
            
            <div className="filters">
              <select
                value={userFilters.branch}
                onChange={e => setUserFilters(f => ({ ...f, branch: e.target.value, section: '' }))}
              >
                <option value="">All Branches</option>
                <option value="MCA">MCA</option>
                <option value="MBA">MBA</option>
              </select>
              <select
                value={userFilters.year}
                onChange={e => setUserFilters(f => ({ ...f, year: e.target.value }))}
                disabled={!userFilters.branch}
              >
                <option value="">All Years</option>
                <option value="1">1</option>
                <option value="2">2</option>
              </select>
              <select
                value={userFilters.section}
                onChange={e => setUserFilters(f => ({ ...f, section: e.target.value }))}
                disabled={!userFilters.branch}
              >
                <option value="">All Sections</option>
                {(userFilters.branch === 'MCA' ? MCA_SECTIONS : userFilters.branch === 'MBA' ? MBA_SECTIONS : []).map(section => (
                  <option key={section} value={section}>{section}</option>
                ))}
              </select>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={userFilters.recent}
                  onChange={e => setUserFilters(f => ({ ...f, recent: e.target.checked }))}
                />
                Show Recent Users First
              </label>
            </div>
            
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>S. No.</th>
                    <th>User ID</th>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Branch</th>
                    <th>Year</th>
                    <th>Section</th>
                    <th>Roll No</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr><td colSpan="9" className="no-data">No users found.</td></tr>
                  ) : (
                    users.map((user, idx) => (
                      <tr key={user._id}>
                        <td>{idx + 1}</td>
                        <td>{user.userId}</td>
                        <td>{user.name}</td>
                        <td>{user.role}</td>
                        <td>{user.branch || '-'}</td>
                        <td>{user.year || '-'}</td>
                        <td>{user.section || '-'}</td>
                        <td>{user.rollNo || '-'}</td>
                        <td>
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteUser(user._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            <div className="dashboard-tabs">
              <button 
                className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
                onClick={() => setActiveTab('users')}
              >
                <i className="bi bi-people"></i> Manage Users
              </button>
              <button 
                className={`tab-btn ${activeTab === 'subjects' ? 'active' : ''}`}
                onClick={() => setActiveTab('subjects')}
              >
                <i className="bi bi-journal"></i> Manage Subjects
              </button>
            </div>

            {activeTab === 'users' && (
              <div className="tab-content">
                <div className="form-section">
                  <h2>Create New User</h2>
                  <form onSubmit={handleCreateUser} className="create-form">
                    <div className="form-row">
                      <select
                        value={newUser.role}
                        onChange={(e) => setNewUser({...newUser, role: e.target.value, branch: '', year: '', section: '', department: ''})}
                        required
                      >
                        <option value="">Select Role</option>
                        <option value="student">Student</option>
                        <option value="hod">HOD</option>
                      </select>
                    </div>
                    
                    {newUser.role === 'student' && (
                      <>
                        <div className="form-row">
                          <input
                            type="text"
                            placeholder="Roll No"
                            value={newUser.rollNo}
                            onChange={(e) => setNewUser({...newUser, rollNo: e.target.value})}
                            required
                          />
                          <input
                            type="text"
                            placeholder="User ID"
                            value={newUser.userId}
                            onChange={(e) => setNewUser({...newUser, userId: e.target.value})}
                            required
                          />
                          <input
                            type="password"
                            placeholder="Password"
                            value={newUser.password}
                            onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                            required
                          />
                        </div>
                        <div className="form-row">
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={newUser.name}
                            onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                            required
                          />
                          <select
                            value={newUser.branch}
                            onChange={e => setNewUser({...newUser, branch: e.target.value, section: ''})}
                            required
                          >
                            <option value="">Select Branch</option>
                            <option value="MCA">MCA</option>
                            <option value="MBA">MBA</option>
                          </select>
                          <select
                            value={newUser.year}
                            onChange={e => setNewUser({...newUser, year: e.target.value})}
                            required
                          >
                            <option value="">Select Year</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                          </select>
                        </div>
                        <div className="form-row">
                          <select
                            value={newUser.section}
                            onChange={e => setNewUser({...newUser, section: e.target.value})}
                            required
                            disabled={!newUser.branch}
                          >
                            <option value="">Select Section</option>
                            {getSectionOptions().map(section => (
                              <option key={section} value={section}>{section}</option>
                            ))}
                          </select>
                        </div>
                      </>
                    )}
                    
                    {newUser.role === 'hod' && (
                      <>
                        <div className="form-row">
                          <input
                            type="text"
                            placeholder="User ID"
                            value={newUser.userId}
                            onChange={(e) => setNewUser({...newUser, userId: e.target.value})}
                            required
                          />
                          <input
                            type="password"
                            placeholder="Password"
                            value={newUser.password}
                            onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                            required
                          />
                        </div>
                        <div className="form-row">
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={newUser.name}
                            onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                            required
                          />
                          <select
                            value={newUser.branch}
                            onChange={e => setNewUser({...newUser, branch: e.target.value})}
                            required
                          >
                            <option value="">Select Branch</option>
                            <option value="MCA">MCA</option>
                            <option value="MBA">MBA</option>
                          </select>
                        </div>
                      </>
                    )}
                    
                    {newUser.role && (
                      <button type="submit" className="submit-btn">Create User</button>
                    )}
                  </form>
                </div>
              </div>
            )}

            {activeTab === 'subjects' && (
              <div className="tab-content">
                <div className="form-section">
                  <h2>Create New Subject</h2>
                  <form onSubmit={handleCreateSubject} className="create-form">
                    <div className="form-row">
                      <input
                        type="text"
                        placeholder="Subject Name"
                        value={newSubject.subjectName}
                        onChange={(e) => setNewSubject({...newSubject, subjectName: e.target.value})}
                        required
                      />
                      <select
                        value={newSubject.branch}
                        onChange={e => setNewSubject({...newSubject, branch: e.target.value, sectionType: ''})}
                        required
                      >
                        <option value="">Select Branch</option>
                        <option value="MCA">MCA</option>
                        <option value="MBA">MBA</option>
                      </select>
                    </div>
                    {newSubject.branch === 'MCA' && (
                      <div className="form-row">
                        <select
                          value={newSubject.sectionType}
                          onChange={e => setNewSubject({...newSubject, sectionType: e.target.value})}
                          required
                        >
                          <option value="">Select Section Type</option>
                          <option value="Regular">Regular</option>
                          <option value="DS">DS</option>
                        </select>
                      </div>
                    )}
                    <div className="form-row">
                      <select
                        value={newSubject.year}
                        onChange={(e) => setNewSubject({...newSubject, year: e.target.value})}
                        required
                      >
                        <option value="">Select Year</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                      </select>
                      <select
                        value={newSubject.term}
                        onChange={(e) => setNewSubject({...newSubject, term: e.target.value})}
                        required
                      >
                        <option value="">Select Term</option>
                        <option value="1">Term 1</option>
                        <option value="2">Term 2</option>
                        <option value="3">Term 3</option>
                        <option value="4">Term 4</option>
                      </select>
                      <select
                        value={newSubject.faculty}
                        onChange={(e) => setNewSubject({...newSubject, faculty: e.target.value})}
                        required
                      >
                        <option value="">Select Faculty</option>
                        <option value="Dr. V Harsha Shastri">Dr. V Harsha Shastri</option>
                        <option value="R K Raman">R K Raman</option>
                        <option value="K SrinivasRao">K SrinivasRao</option>
                        <option value="Malathi">Malathi</option>
                        <option value="Varshini priyamvada">Varshini Priyamvada</option>
                      </select>
                    </div>
                    <button type="submit" className="submit-btn">Create Subject</button>
                  </form>
                </div>
                
                <div className="table-section">
                  <h2>Existing Subjects</h2>
                  <div className="filters">
                    <select
                      value={subjectFilters.branch}
                      onChange={e => setSubjectFilters(f => ({ ...f, branch: e.target.value, sectionType: '' }))}
                    >
                      <option value="">All Branches</option>
                      <option value="MCA">MCA</option>
                      <option value="MBA">MBA</option>
                    </select>
                    {subjectFilters.branch === 'MCA' && (
                      <select
                        value={subjectFilters.sectionType}
                        onChange={e => setSubjectFilters(f => ({ ...f, sectionType: e.target.value }))}
                      >
                        <option value="">All Section Types</option>
                        <option value="Regular">Regular</option>
                        <option value="DS">DS</option>
                      </select>
                    )}
                    <select
                      value={subjectFilters.year}
                      onChange={e => setSubjectFilters(f => ({ ...f, year: e.target.value }))}
                    >
                      <option value="">All Years</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                    </select>
                    <select
                      value={subjectFilters.term}
                      onChange={e => setSubjectFilters(f => ({ ...f, term: e.target.value }))}
                    >
                      <option value="">All Terms</option>
                      <option value="1">Term 1</option>
                      <option value="2">Term 2</option>
                      <option value="3">Term 3</option>
                      <option value="4">Term 4</option>
                    </select>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Subject Name</th>
                        <th>Branch</th>
                        <th>Section Type</th>
                        <th>Year</th>
                        <th>Term</th>
                        <th>Faculty</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjects.map(subject => (
                        <tr key={subject._id}>
                          <td>{subject.subjectName}</td>
                          <td>{subject.branch}</td>
                          <td>{subject.sectionType || '-'}</td>
                          <td>{subject.year}</td>
                          <td>{subject.term}</td>
                          <td>{subject.faculty}</td>
                          <td>
                            <button
                              className="delete-btn"
                              onClick={() => handleDeleteSubject(subject._id)}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;