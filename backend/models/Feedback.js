import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true
  },
  subjectCode: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  term: {
    type: Number,
    required: true
  },
  branch: {
    type: String,
    required: true
  },
  section: {
    type: String,
    required: true
  },
  responses: [{
    question: String,
    rating: {
      type: Number,
      min: 1,
      max: 5
    }
  }],
  overallRating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  comments: String
}, {
  timestamps: true
});

// Compound index to ensure one feedback per student per subject
feedbackSchema.index({ studentId: 1, subjectCode: 1 }, { unique: true });

const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;