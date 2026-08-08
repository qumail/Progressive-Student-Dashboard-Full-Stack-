import dotenv from 'dotenv';
dotenv.config();

import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { User } from '../models/User';
import { Course, Lesson } from '../models/Course';
import { Enrollment } from '../models/Enrollment';
import { Activity } from '../models/Activity';

const DEMO_EMAILS = [
  'student@example.com',
  'student2@example.com',
  'student3@example.com',
  'student4@example.com',
  'student5@example.com',
  'mentor@example.com',
  'mentor2@example.com',
];

const COURSES = [
  {
    title: 'React Fundamentals',
    description: 'Learn the core concepts of React including components, state, and hooks.',
    category: 'Frontend',
    lessons: [
      { title: 'Introduction to React', description: 'What is React and why use it', duration: 45 },
      { title: 'JSX and Components', description: 'Building your first components', duration: 50 },
      { title: 'Props and State', description: 'Managing component data', duration: 55 },
      { title: 'Event Handling', description: 'Responding to user interactions', duration: 40 },
      { title: 'useEffect Hook', description: 'Side effects in functional components', duration: 60 },
      { title: 'Custom Hooks', description: 'Reusable logic with hooks', duration: 50 },
      { title: 'Context API', description: 'Global state management', duration: 55 },
      { title: 'React Router', description: 'Client-side routing', duration: 45 },
      { title: 'Forms in React', description: 'Controlled components and validation', duration: 50 },
    ],
  },
  {
    title: 'Node.js Backend',
    description: 'Build scalable server-side applications with Node.js and Express.',
    category: 'Backend',
    lessons: [
      { title: 'Node.js Basics', description: 'Runtime environment overview', duration: 40 },
      { title: 'Express Setup', description: 'Creating your first server', duration: 45 },
      { title: 'Routing & Middleware', description: 'Request handling patterns', duration: 50 },
      { title: 'REST API Design', description: 'Building RESTful endpoints', duration: 55 },
      { title: 'Error Handling', description: 'Centralized error management', duration: 40 },
      { title: 'Authentication', description: 'JWT and session management', duration: 60 },
      { title: 'Database Integration', description: 'Connecting to MongoDB', duration: 55 },
      { title: 'Testing APIs', description: 'Unit and integration tests', duration: 50 },
      { title: 'Deployment', description: 'Deploying Node.js apps', duration: 45 },
      { title: 'Performance', description: 'Optimizing Node.js applications', duration: 50 },
    ],
  },
  {
    title: 'MongoDB Essentials',
    description: 'Master document databases with MongoDB and Mongoose.',
    category: 'Database',
    lessons: [
      { title: 'NoSQL Concepts', description: 'Document model fundamentals', duration: 35 },
      { title: 'MongoDB Setup', description: 'Installation and configuration', duration: 30 },
      { title: 'CRUD Operations', description: 'Create, read, update, delete', duration: 50 },
      { title: 'Schema Design', description: 'Modeling data effectively', duration: 55 },
      { title: 'Mongoose ODM', description: 'Object document mapping', duration: 50 },
      { title: 'Aggregation Pipeline', description: 'Complex data queries', duration: 60 },
      { title: 'Indexing', description: 'Query performance optimization', duration: 45 },
      { title: 'Relationships', description: 'Embedding vs referencing', duration: 50 },
    ],
  },
  {
    title: 'TypeScript Mastery',
    description: 'Write type-safe JavaScript applications with TypeScript.',
    category: 'Language',
    lessons: [
      { title: 'TypeScript Intro', description: 'Why TypeScript matters', duration: 40 },
      { title: 'Basic Types', description: 'Primitives, arrays, and tuples', duration: 45 },
      { title: 'Interfaces', description: 'Defining object shapes', duration: 50 },
      { title: 'Generics', description: 'Reusable type parameters', duration: 55 },
      { title: 'Type Guards', description: 'Runtime type checking', duration: 45 },
      { title: 'Utility Types', description: 'Partial, Pick, Omit and more', duration: 50 },
      { title: 'TS with React', description: 'Typing React components', duration: 55 },
      { title: 'Advanced Patterns', description: 'Conditional and mapped types', duration: 60 },
      { title: 'Project Setup', description: 'Configuring tsconfig', duration: 40 },
    ],
  },
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(randomInt(8, 20), randomInt(0, 59), 0, 0);
  return date;
}

async function seed() {
  await connectDB();

  console.log('Clearing existing demo data...');
  const existingUsers = await User.find({ email: { $in: DEMO_EMAILS } });
  const userIds = existingUsers.map((u) => u._id);

  if (userIds.length > 0) {
    await Activity.deleteMany({ studentId: { $in: userIds } });
    await Enrollment.deleteMany({ studentId: { $in: userIds } });
  }

  await User.deleteMany({ email: { $in: DEMO_EMAILS } });
  await Activity.deleteMany({});
  await Enrollment.deleteMany({});
  await Lesson.deleteMany({});
  await Course.deleteMany({});

  const passwordHash = await bcrypt.hash('Password123', 10);

  const students = await User.insertMany([
    { name: 'Alex Student', email: 'student@example.com', passwordHash, role: 'student' },
    { name: 'Jamie Lee', email: 'student2@example.com', passwordHash, role: 'student' },
    { name: 'Sam Rivera', email: 'student3@example.com', passwordHash, role: 'student' },
    { name: 'Taylor Kim', email: 'student4@example.com', passwordHash, role: 'student' },
    { name: 'Jordan Park', email: 'student5@example.com', passwordHash, role: 'student' },
  ]);

  await User.insertMany([
    { name: 'Dr. Morgan Mentor', email: 'mentor@example.com', passwordHash, role: 'mentor' },
    { name: 'Prof. Casey Guide', email: 'mentor2@example.com', passwordHash, role: 'mentor' },
  ]);

  console.log('Creating courses and lessons...');
  const courseDocs = [];
  const allLessonsByCourse: mongoose.Types.ObjectId[][] = [];

  for (const courseData of COURSES) {
    const course = await Course.create({
      title: courseData.title,
      description: courseData.description,
      category: courseData.category,
    });
    courseDocs.push(course);

    const lessonIds: mongoose.Types.ObjectId[] = [];
    for (let i = 0; i < courseData.lessons.length; i++) {
      const l = courseData.lessons[i];
      const lesson = await Lesson.create({
        courseId: course._id,
        title: l.title,
        description: l.description,
        order: i + 1,
        duration: l.duration,
      });
      lessonIds.push(lesson._id);
    }
    allLessonsByCourse.push(lessonIds);
  }

  console.log('Creating enrollments and activities...');
  const primaryStudent = students[0];

  for (let si = 0; si < students.length; si++) {
    const student = students[si];
    const completionRates = [0.85, 0.65, 0.5, 0.3, 0.15];

    for (let ci = 0; ci < courseDocs.length; ci++) {
      const course = courseDocs[ci];
      const lessons = allLessonsByCourse[ci];
      const rate = si === 0 ? [0.89, 0.78, 0.56, 0.44][ci] : completionRates[si] * (1 - ci * 0.1);
      const lessonsToComplete = Math.floor(lessons.length * Math.min(rate, 1));

      let status: 'not_started' | 'in_progress' | 'completed' = 'not_started';
      if (lessonsToComplete === 0) status = 'not_started';
      else if (lessonsToComplete >= lessons.length) status = 'completed';
      else status = 'in_progress';

      await Enrollment.create({
        studentId: student._id,
        courseId: course._id,
        status,
        enrolledAt: daysAgo(randomInt(25, 35)),
      });

      for (let li = 0; li < lessonsToComplete; li++) {
        const lessonId = lessons[li];
        const lessonData = COURSES[ci].lessons[li];
        const dayOffset = randomInt(1, 28);

        await Activity.create({
          studentId: student._id,
          courseId: course._id,
          lessonId,
          type: 'LESSON_COMPLETED',
          timeSpent: lessonData.duration + randomInt(-5, 10),
          createdAt: daysAgo(dayOffset),
        });
      }
    }
  }

  console.log('\nSeed completed successfully!');
  console.log('\nDemo credentials:');
  console.log('  Student: student@example.com / Password123');
  console.log('  Mentor:  mentor@example.com / Password123');
  console.log(`\nPrimary student "${primaryStudent.name}" has realistic 30-day activity data.`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
