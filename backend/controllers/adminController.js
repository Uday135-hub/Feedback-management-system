import User from '../models/User.js';
import Subject from '../models/Subject.js';

// Create user (student or hod)
export const createUser = async (req, res) => {
  try {
    const { userId, rollNo, password, name, role, branch, year, section, department } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ userId });
    if (existingUser) {
      return res.status(400).json({ message: 'User ID already exists' });
    }

    const newUser = new User({
      userId,
      rollNo,
      password,
      name,
      role,
      branch,
      year,
      section,
      department
    });

    await newUser.save();

    res.status(201).json({
      message: 'User created successfully',
      user: {
        userId: newUser.userId,
        name: newUser.name,
        role: newUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
};

// Get all users with filters
export const getAllUsers = async (req, res) => {
  try {
    const { branch, year, section, recent } = req.query;
    let query = {};
    
    if (branch) query.branch = branch;
    if (year) query.year = parseInt(year);
    if (section) query.section = section;

    let users = await User.find(query, '-password');
    
    if (recent === 'true') {
      users = users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedUser = await User.findByIdAndUpdate(id, req.body, { new: true }).select('-password');
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};

// Create subject
export const createSubject = async (req, res) => {
  try {
    const { subjectName, branch, year, term, faculty, sectionType } = req.body;

    // Generate subject code
    const subjectCode = `${branch}${year}${term}${Date.now().toString().slice(-3)}`;

    const newSubject = new Subject({
      subjectCode,
      subjectName,
      branch,
      year,
      term,
      faculty,
      sectionType
    });

    await newSubject.save();
    res.status(201).json({ message: 'Subject created successfully', subject: newSubject });
  } catch (error) {
    res.status(500).json({ message: 'Error creating subject', error: error.message });
  }
};

// Get all subjects with filters
export const getAllSubjects = async (req, res) => {
  try {
    const { branch, year, term, sectionType } = req.query;
    let query = {};
    
    if (branch) query.branch = branch;
    if (year) query.year = parseInt(year);
    if (term) query.term = parseInt(term);
    if (sectionType) query.sectionType = sectionType;

    const subjects = await Subject.find(query);
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subjects', error: error.message });
  }
};

// Delete subject
export const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;
    await Subject.findByIdAndDelete(id);
    res.json({ message: 'Subject deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting subject', error: error.message });
  }
};