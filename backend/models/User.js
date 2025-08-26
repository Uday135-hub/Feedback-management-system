import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true
  },
  rollNo: {
    type: String,
    sparse: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'student', 'hod'],
    required: true
  },
  branch: {
    type: String,
    enum: ['MCA', 'MBA'],
    required: function() {
      return this.role !== 'admin';
    }
  },
  year: {
    type: Number,
    enum: [1, 2],
    required: function() {
      return this.role === 'student';
    }
  },
  section: {
    type: String,
    required: function() {
      return this.role === 'student';
    }
  },
  department: String,
  email: String
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;