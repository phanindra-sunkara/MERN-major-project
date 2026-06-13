const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide job title'],
      trim: true
    },
    company: {
      type: String,
      required: [true, 'Please provide company name'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide job description']
    },
    requirements: {
      type: [String],
      default: []
    },
    eligibility: {
      type: String,
      default: ''
    },
    salary: {
      type: String,
      default: ''
    },
    location: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Job', jobSchema);
