import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema({
  subjectCode: {
    type: String,
    required: true,
    unique: true
  },
  subjectName: {
    type: String,
    required: true
  },
  branch: {
    type: String,
    enum: ['MCA', 'MBA'],
    required: true
  },
  year: {
    type: Number,
    enum: [1, 2],
    required: true
  },
  term: {
    type: Number,
    enum: [1, 2, 3, 4],
    required: true
  },
  faculty: {
    type: String,
    required: true
  },
  sectionType: {
    type: String,
    enum: ['Regular', 'DS'],
    required: function() {
      return this.branch === 'MCA';
    }
  }
}, {
  timestamps: true
});

const Subject = mongoose.model('Subject', subjectSchema);
export default Subject;