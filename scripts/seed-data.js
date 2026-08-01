import mongoose from 'mongoose';
import connectDB from '../src/config/db.js';
import User from '../src/models/User.js';
import Teacher from '../src/models/Teacher.js';
import Student from '../src/models/Student.js';
import Class from '../src/models/Class.js';
import Subject from '../src/models/Subject.js';

// Sample data for teachers
const teachers = [
  {
    name: 'John Smith',
    email: 'john.smith@school.com',
    phone: '555-1234',
    address: '123 Main St, Anytown',
    gender: 'Male',
    dateOfBirth: '1980-05-15',
    joinDate: '2018-08-10',
    qualification: 'Ph.D in Mathematics',
    experience: 8,
    salary: 65000,
    subject: 'Mathematics',
    classTeacher: '10A',
    employeeId: 'T001'
  },
  {
    name: 'Sarah Johnson',
    email: 'sarah.johnson@school.com',
    phone: '555-5678',
    address: '456 Elm St, Anytown',
    gender: 'Female',
    dateOfBirth: '1985-11-22',
    joinDate: '2019-07-15',
    qualification: 'Master of Arts in English',
    experience: 6,
    salary: 58000,
    subject: 'English',
    classTeacher: '9B',
    employeeId: 'T002'
  },
  {
    name: 'Michael Chen',
    email: 'michael.chen@school.com',
    phone: '555-9012',
    address: '789 Oak St, Anytown',
    gender: 'Male',
    dateOfBirth: '1982-03-30',
    joinDate: '2017-08-05',
    qualification: 'Master of Science in Physics',
    experience: 10,
    salary: 62000,
    subject: 'Physics',
    classTeacher: '11A',
    employeeId: 'T003'
  }
];

// Sample data for students
const students = [
  {
    name: 'Emily Wilson',
    rollNumber: 'S001',
    gender: 'Female',
    dateOfBirth: '2006-04-12',
    joinDate: '2018-06-15',
    grade: '10A',
    address: '234 Pine St, Anytown',
    email: 'emily.wilson@student.com',
    phone: '555-3456',
    parentName: 'Robert Wilson',
    parentPhone: '555-3457',
    parentEmail: 'robert.wilson@example.com',
    bloodGroup: 'A+',
    emergencyContact: '555-3458',
    fees: [
      {
        type: 'Tuition',
        amount: 5000,
        status: 'Paid',
        date: '2023-01-15',
        dueDate: '2023-01-10'
      }
    ]
  },
  {
    name: 'James Brown',
    rollNumber: 'S002',
    gender: 'Male',
    dateOfBirth: '2005-08-23',
    joinDate: '2018-06-15',
    grade: '11A',
    address: '567 Cedar St, Anytown',
    email: 'james.brown@student.com',
    phone: '555-7890',
    parentName: 'Linda Brown',
    parentPhone: '555-7891',
    parentEmail: 'linda.brown@example.com',
    bloodGroup: 'O+',
    emergencyContact: '555-7892',
    fees: [
      {
        type: 'Tuition',
        amount: 5000,
        status: 'Paid',
        date: '2023-01-18',
        dueDate: '2023-01-10'
      }
    ]
  },
  {
    name: 'Sophia Lee',
    rollNumber: 'S003',
    gender: 'Female',
    dateOfBirth: '2007-01-05',
    joinDate: '2019-06-20',
    grade: '9B',
    address: '890 Maple St, Anytown',
    email: 'sophia.lee@student.com',
    phone: '555-2345',
    parentName: 'David Lee',
    parentPhone: '555-2346',
    parentEmail: 'david.lee@example.com',
    bloodGroup: 'B+',
    emergencyContact: '555-2347',
    fees: [
      {
        type: 'Tuition',
        amount: 5000,
        status: 'Paid',
        date: '2023-01-09',
        dueDate: '2023-01-10'
      }
    ]
  }
];

// Sample data for classes
const classes = [
  {
    name: '9B',
    grade: 9,
    section: 'B',
    classTeacher: 'Sarah Johnson',
    maxStudents: 30,
    currentStudents: 24,
    schedule: [
      { day: 'Monday', startTime: '08:00', endTime: '14:30' },
      { day: 'Tuesday', startTime: '08:00', endTime: '14:30' },
      { day: 'Wednesday', startTime: '08:00', endTime: '14:30' },
      { day: 'Thursday', startTime: '08:00', endTime: '14:30' },
      { day: 'Friday', startTime: '08:00', endTime: '14:30' }
    ],
    room: 'B102'
  },
  {
    name: '10A',
    grade: 10,
    section: 'A',
    classTeacher: 'John Smith',
    maxStudents: 30,
    currentStudents: 28,
    schedule: [
      { day: 'Monday', startTime: '08:00', endTime: '15:30' },
      { day: 'Tuesday', startTime: '08:00', endTime: '15:30' },
      { day: 'Wednesday', startTime: '08:00', endTime: '15:30' },
      { day: 'Thursday', startTime: '08:00', endTime: '15:30' },
      { day: 'Friday', startTime: '08:00', endTime: '13:30' }
    ],
    room: 'A201'
  },
  {
    name: '11A',
    grade: 11,
    section: 'A',
    classTeacher: 'Michael Chen',
    maxStudents: 25,
    currentStudents: 22,
    schedule: [
      { day: 'Monday', startTime: '08:30', endTime: '16:00' },
      { day: 'Tuesday', startTime: '08:30', endTime: '16:00' },
      { day: 'Wednesday', startTime: '08:30', endTime: '16:00' },
      { day: 'Thursday', startTime: '08:30', endTime: '16:00' },
      { day: 'Friday', startTime: '08:30', endTime: '13:00' }
    ],
    room: 'A301'
  }
];

// Sample data for subjects
const subjects = [
  {
    name: 'Mathematics',
    code: 'MATH101',
    description: 'Basic mathematics including algebra, geometry, and calculus',
    teacher: 'John Smith',
    classes: ['10A', '11A'],
    creditHours: 4
  },
  {
    name: 'English',
    code: 'ENG101',
    description: 'English language and literature studies',
    teacher: 'Sarah Johnson',
    classes: ['9B', '10A'],
    creditHours: 3
  },
  {
    name: 'Physics',
    code: 'PHY101',
    description: 'Introductory physics including mechanics, waves, and thermodynamics',
    teacher: 'Michael Chen',
    classes: ['11A'],
    creditHours: 4
  }
];

// Function to seed data
async function seedDatabase() {
  try {
    // Connect to database
    await connectDB();
    console.log('Connected to MongoDB');

    // Clear existing data
    await Teacher.deleteMany({});
    await Student.deleteMany({});
    await Class.deleteMany({});
    await Subject.deleteMany({});
    
    // Create users for teachers
    const teacherUsers = teachers.map(teacher => ({
      name: teacher.name,
      email: teacher.email,
      password: 'password123', // Default password
      role: 'teacher'
    }));
    
    await User.insertMany(teacherUsers);
    console.log('Teacher users created');
    
    // Create teacher records
    await Teacher.insertMany(teachers);
    console.log('Teachers created');
    
    // Create student users
    const studentUsers = students.map(student => ({
      name: student.name,
      email: student.email,
      password: 'password123', // Default password
      role: 'student'
    }));
    
    await User.insertMany(studentUsers);
    console.log('Student users created');
    
    // Create student records
    await Student.insertMany(students);
    console.log('Students created');
    
    // Create classes
    await Class.insertMany(classes);
    console.log('Classes created');
    
    // Create subjects
    await Subject.insertMany(subjects);
    console.log('Subjects created');
    
    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase(); 