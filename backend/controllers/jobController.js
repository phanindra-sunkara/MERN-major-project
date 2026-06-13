const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');

// @desc    Get all job postings (with search and pagination)
// @route   GET /api/jobs
// @access  Private
const getJobs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const keyword = req.query.keyword
      ? {
          $or: [
            { title: { $regex: req.query.keyword, $options: 'i' } },
            { company: { $regex: req.query.keyword, $options: 'i' } },
            { location: { $regex: req.query.keyword, $options: 'i' } }
          ]
        }
      : {};

    const statusFilter = { status: 'open' };
    
    // Admins can see both open and closed jobs
    const query = req.user.role === 'admin' ? keyword : { ...keyword, ...statusFilter };

    const count = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      jobs,
      page,
      pages: Math.ceil(count / limit),
      totalJobs: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Private
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (job) {
      res.json(job);
    } else {
      res.status(404).json({ message: 'Job posting not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a job posting (Admin)
// @route   POST /api/jobs
// @access  Private/Admin
const createJob = async (req, res) => {
  try {
    const { title, company, description, requirements, eligibility, salary, location } = req.body;

    const parsedRequirements = Array.isArray(requirements)
      ? requirements
      : (requirements ? requirements.split(',').map(req => req.trim()) : []);

    const job = new Job({
      title,
      company,
      description,
      requirements: parsedRequirements,
      eligibility,
      salary,
      location
    });

    const createdJob = await job.save();
    res.status(201).json(createdJob);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a job posting (Admin)
// @route   PUT /api/jobs/:id
// @access  Private/Admin
const updateJob = async (req, res) => {
  try {
    const { title, company, description, requirements, eligibility, salary, location, status } = req.body;
    const job = await Job.findById(req.params.id);

    if (job) {
      const parsedRequirements = Array.isArray(requirements)
        ? requirements
        : (requirements ? requirements.split(',').map(req => req.trim()) : job.requirements);

      job.title = title || job.title;
      job.company = company || job.company;
      job.description = description || job.description;
      job.requirements = parsedRequirements;
      job.eligibility = eligibility !== undefined ? eligibility : job.eligibility;
      job.salary = salary !== undefined ? salary : job.salary;
      job.location = location !== undefined ? location : job.location;
      job.status = status || job.status;

      const updatedJob = await job.save();
      res.json(updatedJob);
    } else {
      res.status(404).json({ message: 'Job not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a job posting (Admin)
// @route   DELETE /api/jobs/:id
// @access  Private/Admin
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (job) {
      await Job.deleteOne({ _id: job._id });
      // Delete all applications for this job as well
      await Application.deleteMany({ job: job._id });

      res.json({ message: 'Job posting and related applications removed successfully' });
    } else {
      res.status(404).json({ message: 'Job not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Apply for a job
// @route   POST /api/jobs/:id/apply
// @access  Private (Student)
const applyForJob = async (req, res) => {
  try {
    const { coverLetter } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status === 'closed') {
      return res.status(400).json({ message: 'Applications for this job are closed' });
    }

    // Check if student has already applied
    const alreadyApplied = await Application.findOne({
      job: req.params.id,
      student: req.user._id
    });

    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    // Find student's resume
    let resumePath = '';
    if (req.file) {
      resumePath = `/uploads/${req.file.filename}`;
    } else if (req.user.profile && req.user.profile.resume) {
      resumePath = req.user.profile.resume;
    }

    if (!resumePath) {
      return res.status(400).json({
        message: 'Please upload a resume or add one to your profile before applying'
      });
    }

    const application = new Application({
      job: req.params.id,
      student: req.user._id,
      resume: resumePath,
      coverLetter: coverLetter || '',
      status: 'applied'
    });

    const createdApplication = await application.save();
    res.status(201).json(createdApplication);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in student applications
// @route   GET /api/jobs/my/applications
// @access  Private (Student)
const getStudentApplications = async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('job')
      .sort({ appliedAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all applications for a job (Admin)
// @route   GET /api/jobs/:id/applications
// @access  Private/Admin
const getJobApplications = async (req, res) => {
  try {
    const applications = await Application.find({ job: req.params.id })
      .populate('student', 'name email profile')
      .sort({ appliedAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update application status (Admin)
// @route   PUT /api/jobs/applications/:applicationId/status
// @access  Private/Admin
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.applicationId);

    if (application) {
      application.status = status || application.status;
      const updatedApplication = await application.save();
      res.json(updatedApplication);
    } else {
      res.status(404).json({ message: 'Application not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  applyForJob,
  getStudentApplications,
  getJobApplications,
  updateApplicationStatus
};
