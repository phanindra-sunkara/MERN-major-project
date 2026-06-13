const User = require('../models/User');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get dashboard analytics based on role
// @route   GET /api/analytics
// @access  Private
const getDashboardAnalytics = async (req, res) => {
  try {
    const role = req.user.role;

    if (role === 'admin') {
      // 1. Total Counts
      const totalStudents = await User.countDocuments({ role: 'student' });
      const totalTrainers = await User.countDocuments({ role: 'trainer' });
      const totalCourses = await Course.countDocuments();
      const totalJobs = await Job.countDocuments();

      // 2. Assignment Stats
      const totalAssignments = await Assignment.countDocuments();
      const totalSubmissions = await Submission.countDocuments();
      const gradedSubmissions = await Submission.countDocuments({ status: 'graded' });
      const pendingSubmissions = await Submission.countDocuments({ status: 'pending' });

      // 3. Placement Stats
      const totalApplications = await Application.countDocuments();
      const shortlistedApplications = await Application.countDocuments({ status: 'shortlisted' });
      const rejectedApplications = await Application.countDocuments({ status: 'rejected' });
      const appliedApplications = await Application.countDocuments({ status: 'applied' });

      // 4. Graph Data: Enrollments per course
      const courses = await Course.find().select('title studentsEnrolled');
      const courseEnrollments = courses.map(course => ({
        name: course.title,
        studentsCount: course.studentsEnrolled.length
      }));

      // 5. Graph Data: Applications per job
      const jobs = await Job.find().select('title');
      const jobApplications = [];
      for (const job of jobs) {
        const appCount = await Application.countDocuments({ job: job._id });
        jobApplications.push({
          title: job.title,
          applicationsCount: appCount
        });
      }

      return res.json({
        totalStudents,
        totalTrainers,
        totalCourses,
        totalJobs,
        assignmentStats: {
          totalAssignments,
          totalSubmissions,
          gradedSubmissions,
          pendingSubmissions
        },
        placementStats: {
          totalApplications,
          shortlistedApplications,
          rejectedApplications,
          appliedApplications
        },
        courseEnrollments,
        jobApplications
      });

    } else if (role === 'trainer') {
      // Find trainer courses
      const trainerCourses = await Course.find({ trainer: req.user._id });
      const courseIds = trainerCourses.map(c => c._id);

      const totalTrainerCourses = trainerCourses.length;

      // Calculate total students (union of enrolled students across trainer's courses)
      const studentIdsSet = new Set();
      trainerCourses.forEach(c => {
        c.studentsEnrolled.forEach(sId => studentIdsSet.add(sId.toString()));
      });
      const totalStudentsEnrolled = studentIdsSet.size;

      // Find assignments in trainer courses
      const trainerAssignments = await Assignment.find({ course: { $in: courseIds } });
      const assignmentIds = trainerAssignments.map(a => a._id);
      const totalTrainerAssignments = trainerAssignments.length;

      // Submissions stats for these assignments
      const totalTrainerSubmissions = await Submission.countDocuments({ assignment: { $in: assignmentIds } });
      const gradedTrainerSubmissions = await Submission.countDocuments({
        assignment: { $in: assignmentIds },
        status: 'graded'
      });
      const pendingTrainerSubmissions = totalTrainerSubmissions - gradedTrainerSubmissions;

      // Course details for list
      const courseEnrollmentDetails = trainerCourses.map(c => ({
        id: c._id,
        title: c.title,
        studentsCount: c.studentsEnrolled.length,
        materialsCount: c.materials.length
      }));

      return res.json({
        totalTrainerCourses,
        totalStudentsEnrolled,
        totalTrainerAssignments,
        assignmentStats: {
          totalSubmissions: totalTrainerSubmissions,
          gradedSubmissions: gradedTrainerSubmissions,
          pendingSubmissions: pendingTrainerSubmissions
        },
        courses: courseEnrollmentDetails
      });

    } else if (role === 'student') {
      // Enrolled courses count
      const enrolledCoursesCount = await Course.countDocuments({ studentsEnrolled: req.user._id });

      // Student submissions
      const submissions = await Submission.find({ student: req.user._id });
      const totalSubmissions = submissions.length;
      const gradedCount = submissions.filter(s => s.status === 'graded').length;

      // Calculate Performance Average (if graded submissions exist)
      let totalMaxMarks = 0;
      let totalObtainedMarks = 0;
      let performancePercent = 0;

      for (const sub of submissions) {
        if (sub.status === 'graded') {
          const assignment = await Assignment.findById(sub.assignment);
          if (assignment) {
            totalMaxMarks += assignment.maxMarks;
            totalObtainedMarks += sub.marksObtained;
          }
        }
      }

      if (totalMaxMarks > 0) {
        performancePercent = Math.round((totalObtainedMarks / totalMaxMarks) * 100);
      }

      // Applied jobs count
      const appliedJobsCount = await Application.countDocuments({ student: req.user._id });
      const shortlistedJobsCount = await Application.countDocuments({ student: req.user._id, status: 'shortlisted' });

      return res.json({
        enrolledCoursesCount,
        totalSubmissions,
        gradedSubmissionsCount: gradedCount,
        performancePercent,
        appliedJobsCount,
        shortlistedJobsCount
      });
    }

    res.status(400).json({ message: 'Role not recognized' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardAnalytics
};
