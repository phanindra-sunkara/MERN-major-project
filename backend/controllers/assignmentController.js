const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const Submission = require('../models/Submission');

// @desc    Create an assignment
// @route   POST /api/assignments
// @access  Private (Trainer/Admin)
const createAssignment = async (req, res) => {
  try {
    const { title, description, courseId, dueDate, maxMarks } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check ownership
    if (course.trainer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to create assignments for this course' });
    }

    const assignment = new Assignment({
      title,
      description,
      course: courseId,
      dueDate,
      maxMarks: maxMarks || 100
    });

    const createdAssignment = await assignment.save();
    res.status(201).json(createdAssignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get assignments for a course
// @route   GET /api/assignments/course/:courseId
// @access  Private
const getCourseAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({ course: req.params.courseId }).sort({ dueDate: 1 });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get assignment by ID
// @route   GET /api/assignments/:id
// @access  Private
const getAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('course', 'title trainer');
    if (assignment) {
      res.json(assignment);
    } else {
      res.status(404).json({ message: 'Assignment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update an assignment
// @route   PUT /api/assignments/:id
// @access  Private (Trainer/Admin)
const updateAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, maxMarks } = req.body;
    const assignment = await Assignment.findById(req.params.id).populate('course');

    if (assignment) {
      // Check ownership
      if (assignment.course.trainer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to update this assignment' });
      }

      assignment.title = title || assignment.title;
      assignment.description = description || assignment.description;
      assignment.dueDate = dueDate || assignment.dueDate;
      assignment.maxMarks = maxMarks || assignment.maxMarks;

      const updatedAssignment = await assignment.save();
      res.json(updatedAssignment);
    } else {
      res.status(404).json({ message: 'Assignment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an assignment
// @route   DELETE /api/assignments/:id
// @access  Private (Trainer/Admin)
const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('course');

    if (assignment) {
      // Check ownership
      if (assignment.course.trainer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to delete this assignment' });
      }

      await Assignment.deleteOne({ _id: assignment._id });
      // Delete any submissions for this assignment as well
      await Submission.deleteMany({ assignment: assignment._id });

      res.json({ message: 'Assignment removed successfully' });
    } else {
      res.status(404).json({ message: 'Assignment not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit an assignment
// @route   POST /api/assignments/:id/submit
// @access  Private (Student)
const submitAssignment = async (req, res) => {
  try {
    const { submissionText } = req.body;
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check if user is enrolled in course
    const course = await Course.findById(assignment.course);
    if (!course.studentsEnrolled.includes(req.user._id)) {
      return res.status(403).json({ message: 'You must be enrolled in the course to submit assignments' });
    }

    // Check if submission already exists
    let submission = await Submission.findOne({
      assignment: req.params.id,
      student: req.user._id
    });

    let fileUrl = '';
    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
    }

    if (submission) {
      // If graded, deny updating
      if (submission.status === 'graded') {
        return res.status(400).json({ message: 'Cannot update submission. It has already been graded.' });
      }
      
      submission.submissionText = submissionText || submission.submissionText;
      if (fileUrl) {
        submission.fileUrl = fileUrl;
      }
      submission.submittedAt = Date.now();
      
      const updatedSubmission = await submission.save();
      return res.json(updatedSubmission);
    } else {
      // Create new submission
      submission = new Submission({
        assignment: req.params.id,
        student: req.user._id,
        submissionText,
        fileUrl,
        status: 'pending'
      });

      const createdSubmission = await submission.save();
      return res.status(201).json(createdSubmission);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in student submissions
// @route   GET /api/assignments/my/submissions
// @access  Private (Student)
const getStudentSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate({
        path: 'assignment',
        select: 'title maxMarks dueDate course',
        populate: {
          path: 'course',
          select: 'title'
        }
      })
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get submissions for a specific assignment (Trainer/Admin)
// @route   GET /api/assignments/:id/submissions
// @access  Private (Trainer/Admin)
const getAssignmentSubmissions = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('course');
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check ownership
    if (assignment.course.trainer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view submissions for this assignment' });
    }

    const submissions = await Submission.find({ assignment: req.params.id })
      .populate('student', 'name email profile')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Grade a student submission
// @route   PUT /api/assignments/submissions/:submissionId/grade
// @access  Private (Trainer/Admin)
const gradeSubmission = async (req, res) => {
  try {
    const { marksObtained, feedback } = req.body;
    const submission = await Submission.findById(req.params.submissionId).populate({
      path: 'assignment',
      populate: { path: 'course' }
    });

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Check ownership (must be course trainer or admin)
    if (submission.assignment.course.trainer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to grade this submission' });
    }

    // Check bounds
    if (marksObtained < 0 || marksObtained > submission.assignment.maxMarks) {
      return res.status(400).json({
        message: `Marks obtained must be between 0 and maximum marks (${submission.assignment.maxMarks})`
      });
    }

    submission.marksObtained = marksObtained;
    submission.feedback = feedback || '';
    submission.status = 'graded';

    const gradedSubmission = await submission.save();
    res.json(gradedSubmission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createAssignment,
  getCourseAssignments,
  getAssignmentById,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
  getStudentSubmissions,
  getAssignmentSubmissions,
  gradeSubmission
};
