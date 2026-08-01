// @ts-ignore
import React, { Component, ErrorInfo, ReactNode, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundaryFallback from './pages/ErrorBoundaryFallback';

// Layouts
import AdminLayout from './components/layout/AdminLayout';
import TeacherLayout from './components/layout/TeacherLayout';
import StudentLayout from './components/layout/StudentLayout';

// Pages
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Unauthorized from './pages/Unauthorized';
import TokenDebug from './pages/TokenDebug';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import Teachers from './pages/admin/Teachers';
import AddTeacher from './pages/admin/AddTeacher';
import SimpleAddTeacher from './pages/admin/SimpleAddTeacher';
import EditTeacher from './pages/admin/EditTeacher';
import TeacherDetails from './pages/admin/TeacherDetails';
import Attendance from './pages/admin/Attendance';
import Students from './pages/admin/Students';
import StudentDetails from './pages/admin/StudentDetails';
import Classes from './pages/admin/Classes';
import AddClass from './pages/admin/AddClass';
import Subjects from './pages/admin/Subjects';
import AddSubject from './pages/admin/AddSubject';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';
import AddStudent from './pages/admin/AddStudent';
import ActivityLog from './pages/admin/ActivityLog';
import Tasks from './pages/admin/Tasks';
import AdminCalendar from './pages/admin/Calendar';
import Finance from './pages/admin/Finance';

// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherClasses from './pages/teacher/Classes';
import TeacherStudents from './pages/teacher/Students';
import TeacherAttendance from './pages/teacher/Attendance';
import TeacherAssignments from './pages/teacher/Assignments';
import AssignmentCreate from './pages/teacher/AssignmentCreate';
import TeacherGrades from './pages/teacher/Grades';
import TeacherMaterials from './pages/teacher/Materials';
import TeacherMessages from './pages/teacher/Messages';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentClasses from './pages/student/Classes';
import StudentAssignments from './pages/student/Assignments';
import StudentMaterials from './pages/student/Materials';
import StudentGrades from './pages/student/Grades';
import StudentAttendance from './pages/student/Attendance';
import StudentMessages from './pages/student/Messages';
import StudentProfile from './pages/student/Profile';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#f50057',
    },
  },
  typography: {
    fontFamily: 'Poppins, Arial, sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

// Protected Route Component
const ProtectedRoute = ({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode; 
  allowedRoles: string[]; 
}) => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (!allowedRoles.includes(user?.role || '')) {
    return <Navigate to="/unauthorized" />;
  }
  
  return <>{children}</>;
};

// Error Boundary Component
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { 
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { 
      hasError: true,
      error: error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  resetErrorBoundary = () => {
    this.setState({ 
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render(): ReactNode {
    if (this.state.hasError && this.state.error) {
      return (
        <ErrorBoundaryFallback
          error={this.state.error}
          errorInfo={this.state.errorInfo || undefined}
          resetErrorBoundary={this.resetErrorBoundary}
        />
      );
    }

    return this.props.children;
  }
}

const App = () => {
  // Add a test effect to check backend connection
  useEffect(() => {
    // Test API connection
    fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'test'
      }),
    })
      .then(response => {
        console.log('Backend connection response status:', response.status);
        return response.json();
      })
      .then(data => {
        console.log('Backend response data:', data);
      })
      .catch(error => {
        console.error('Error connecting to backend:', error);
      });
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Navigate to="/login" />} />
                <Route path="/login" element={<Login />} />
                <Route path="/unauthorized" element={<Unauthorized />} />
                <Route path="/debug" element={<TokenDebug />} />
                
                {/* Admin Routes */}
                <Route path="/admin" element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }>
                  <Route index element={<AdminDashboard />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="teachers" element={<Teachers />} />
                  <Route path="teachers/add" element={<AddTeacher />} />
                  <Route path="teachers/simple-add" element={<SimpleAddTeacher />} />
                  <Route path="teachers/edit/:id" element={<EditTeacher />} />
                  <Route path="teachers/view/:id" element={<TeacherDetails />} />
                  <Route path="attendance" element={<Attendance />} />
                  <Route path="students" element={<Students />} />
                  <Route path="students/add" element={<AddStudent />} />
                  <Route path="students/view/:id" element={<StudentDetails />} />
                  <Route path="students/edit/:id" element={<StudentDetails />} />
                  <Route path="classes" element={<Classes />} />
                  <Route path="classes/add" element={<AddClass />} />
                  <Route path="subjects" element={<Subjects />} />
                  <Route path="subjects/add" element={<AddSubject />} />
                  <Route path="reports" element={<Reports />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="activity-log" element={<ActivityLog />} />
                  <Route path="tasks" element={<Tasks />} />
                  <Route path="calendar" element={<AdminCalendar />} />
                  <Route path="finance" element={<Finance />} />
                </Route>
                
                {/* Teacher Routes */}
                <Route path="/teacher" element={
                  <ProtectedRoute allowedRoles={['teacher']}>
                    <TeacherLayout />
                  </ProtectedRoute>
                }>
                  <Route index element={<TeacherDashboard />} />
                  <Route path="dashboard" element={<TeacherDashboard />} />
                  <Route path="classes" element={<TeacherClasses />} />
                  <Route path="students" element={<TeacherStudents />} />
                  <Route path="attendance" element={<TeacherAttendance />} />
                  <Route path="assignments" element={<TeacherAssignments />} />
                  <Route path="assignments/create" element={<AssignmentCreate />} />
                  <Route path="grades" element={<TeacherGrades />} />
                  <Route path="materials" element={<TeacherMaterials />} />
                  <Route path="messages" element={<TeacherMessages />} />
                </Route>
                
                {/* Student Routes */}
                <Route path="/student" element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentLayout />
                  </ProtectedRoute>
                }>
                  <Route index element={<StudentDashboard />} />
                  <Route path="dashboard" element={<StudentDashboard />} />
                  <Route path="classes" element={<StudentClasses />} />
                  <Route path="assignments" element={<StudentAssignments />} />
                  <Route path="materials" element={<StudentMaterials />} />
                  <Route path="grades" element={<StudentGrades />} />
                  <Route path="attendance" element={<StudentAttendance />} />
                  <Route path="messages" element={<StudentMessages />} />
                  <Route path="profile" element={<StudentProfile />} />
                </Route>
                
                {/* 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </LocalizationProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
