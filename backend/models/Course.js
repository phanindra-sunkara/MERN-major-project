const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide material title']
  },
  fileType: {
    type: String,
    enum: ['pdf', 'video', 'note', 'other'],
    required: [true, 'Please specify file type']
  },
  fileUrl: {
    type: String,
    required: [true, 'Please provide file url/path']
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide course title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide course description']
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    materials: [materialSchema],
    studentsEnrolled: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Course', courseSchema);
