const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Job = require('../models/Job');
const Application = require('../models/Application');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/smart-learning-placement');
    console.log('Connected to MongoDB for seeding...');

    // Clear existing collections
    await User.deleteMany();
    await Course.deleteMany();
    await Assignment.deleteMany();
    await Submission.deleteMany();
    await Job.deleteMany();
    await Application.deleteMany();
    console.log('Database cleared.');

    // 1. Create Users
    console.log('Seeding users...');
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin'
    });

    const trainer = await User.create({
      name: 'Dr. Sarah Smith',
      email: 'trainer@example.com',
      password: 'password123',
      role: 'trainer',
      profile: {
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Python'],
        education: 'Ph.D. in Computer Science',
        experience: '10+ Years in Software Instruction',
        phone: '123-456-7890',
        bio: 'Senior technology trainer and curriculum architect passionate about MERN stack and data architecture.'
      }
    });

    const student = await User.create({
      name: 'Alex Johnson',
      email: 'student@example.com',
      password: 'password123',
      role: 'student',
      profile: {
        skills: ['JavaScript', 'HTML5', 'CSS3', 'SQL'],
        education: 'Bachelor of Technology (Pre-final year)',
        phone: '987-654-3210',
        bio: 'Aspiring full-stack engineer, looking to enhance backend engineering expertise and secure an internship.'
      }
    });

    console.log('Users seeded successfully.');

    // 2. Create Course
    console.log('Seeding courses...');
    const course = await Course.create({
      title: 'Full Stack Web Development (MERN)',
      description: 'Master the MongoDB, Express, React, and Node.js stack. This comprehensive course covers server setups, components design, APIs integration, and databases storage.',
      trainer: trainer._id,
      materials: [
        {
          title: 'MERN Stack Roadmap Notes',
          fileType: 'pdf',
          fileUrl: '/uploads/mern-roadmap-notes.pdf'
        },
        {
          title: 'React Architecture Video Lecture',
          fileType: 'video',
          fileUrl: '/uploads/react-architecture-lecture.mp4'
        }
      ],
      studentsEnrolled: [student._id]
    });
    console.log('Course seeded successfully.');

    // 3. Create Assignment
    console.log('Seeding assignments...');
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7); // Due in 7 days
    const assignment = await Assignment.create({
      title: 'REST API Construction with Express',
      description: 'Build a secure REST API implementing Express routes, request validation, Bcrypt password hashing, and JWT authorization for a mock library system.',
      course: course._id,
      dueDate: dueDate,
      maxMarks: 100
    });
    console.log('Assignment seeded successfully.');

    // 4. Create Job Listing
    console.log('Seeding jobs...');
    await Job.create({
      title: 'Associate MERN Stack Developer',
      company: 'TechCorp Solutions',
      description: 'We are seeking an Associate Developer to join our core product engineering team. Responsibilities include building API endpoints, designing UI panels, and maintaining Mongoose databases.',
      requirements: ['Proficient in React.js and REST APIs', 'Familiar with MongoDB Atlas', 'Strong understanding of modern ES6 syntax'],
      eligibility: 'B.Tech/MCA 2026/2027 Graduates',
      salary: '$60,000 - $75,000 / Year',
      location: 'New York, NY (Hybrid)',
      status: 'open'
    });

    await Job.create({
      title: 'Backend Software Engineering Intern',
      company: 'DataScale Systems',
      description: 'Join our data platform team building Express backend pipelines and optimization indices on MongoDB collections.',
      requirements: ['Knowledge of Node.js and Express', 'Understanding of relational & non-relational database design', 'Git version control familiarity'],
      eligibility: 'B.Tech/B.Sc Computer Science students',
      salary: '$30 / Hour',
      location: 'Remote',
      status: 'open'
    });

    console.log('Jobs seeded successfully.');

    console.log('Database seeding finished.');
    mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
