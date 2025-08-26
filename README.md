# Student Feedback Management System

A complete MERN stack application for managing student feedback in educational institutions.

## Features

### Admin Dashboard
- Create and manage users (students and HODs)
- Create and manage subjects
- Filter and search functionality
- User management with role-based access

### Student Dashboard
- View assigned subjects by year and term
- Submit feedback for subjects
- View feedback history
- Interactive feedback form with star ratings

### HOD Dashboard
- View feedback analytics and summaries
- Section-wise performance analysis
- Subject-wise detailed feedback
- Interactive charts and visualizations

## Tech Stack

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing
- CORS enabled

### Frontend
- React.js (JavaScript)
- Bootstrap for styling
- Chart.js for data visualization
- Axios for API calls
- Bootstrap Icons

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- MongoDB Compass (optional, for database management)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with the following variables:
```
MONGODB_URI=mongodb://localhost:27017/student_feedback
JWT_SECRET=your_jwt_secret_key_here
PORT=5000
```

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the frontend development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Default Admin Account

To get started, you'll need to create an admin account directly in the database. Here's a sample admin user:

```javascript
{
  userId: "admin",
  password: "admin123", // This will be hashed automatically
  name: "System Administrator",
  role: "admin"
}
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Admin Routes
- `POST /api/admin/create-user` - Create new user
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `POST /api/admin/create-subject` - Create new subject
- `GET /api/admin/subjects` - Get all subjects
- `DELETE /api/admin/subjects/:id` - Delete subject

### Student Routes
- `GET /api/student/subjects/:year/:term` - Get subjects for student
- `POST /api/student/feedback` - Submit feedback
- `GET /api/student/feedback-questions` - Get feedback questions
- `GET /api/student/my-feedbacks` - Get student's submitted feedbacks

### HOD Routes
- `GET /api/hod/feedback-summary` - Get feedback summary
- `GET /api/hod/section-performance` - Get section performance
- `GET /api/hod/subject-feedback/:subjectCode` - Get detailed subject feedback

## Database Schema

### User Schema
- userId (String, unique)
- rollNo (String, for students)
- password (String, hashed)
- name (String)
- role (String: admin, student, hod)
- branch (String: MCA, MBA)
- year (Number: 1, 2)
- section (String)
- department (String)

### Subject Schema
- subjectCode (String, unique)
- subjectName (String)
- branch (String: MCA, MBA)
- year (Number: 1, 2)
- term (Number: 1, 2, 3, 4)
- faculty (String)

### Feedback Schema
- studentId (String)
- subjectCode (String)
- year (Number)
- term (Number)
- branch (String)
- section (String)
- responses (Array of question-rating pairs)
- overallRating (Number: 1-5)
- comments (String)

## Usage

1. **Admin Login**: Use admin credentials to access the admin dashboard
2. **Create Users**: Add students and HODs through the admin panel
3. **Create Subjects**: Set up subjects for different branches, years, and terms
4. **Student Feedback**: Students can log in and provide feedback for their subjects
5. **HOD Analytics**: HODs can view comprehensive feedback analytics for their department

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.