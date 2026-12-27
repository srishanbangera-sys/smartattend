import { projectId, publicAnonKey } from '../../utils/supabase/info';

const SERVER_URL = `https://${projectId}.supabase.co/functions/v1/make-server-41be7d51`;

// Helper function to make API calls
const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const response = await fetch(`${SERVER_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`,
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('API Error:', response.status, errorText);
    throw new Error(`API Error: ${response.status} ${errorText}`);
  }

  return response.json();
};

// User Management API
export const userAPI = {
  // Get all users for a college
  getUsers: (collegeId: string) =>
    apiCall(`/users?collegeId=${encodeURIComponent(collegeId)}`),

  // Create a new user
  createUser: (userData: any) =>
    apiCall('/users', {
      method: 'POST',
      body: JSON.stringify(userData)
    }),

  // Update user
  updateUser: (userId: string, userData: any) =>
    apiCall(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData)
    }),

  // Delete user
  deleteUser: (userId: string) =>
    apiCall(`/users/${userId}`, {
      method: 'DELETE'
    }),

  // Login
  login: (email: string, collegeId: string) =>
    apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, collegeId })
    }),
};

// College Management API
export const collegeAPI = {
  // Get all colleges
  getColleges: () =>
    apiCall('/colleges'),

  // Get college by ID
  getCollege: (collegeId: string) =>
    apiCall(`/colleges/${collegeId}`),

  // Create college
  createCollege: (collegeData: any) =>
    apiCall('/colleges', {
      method: 'POST',
      body: JSON.stringify(collegeData)
    }),
};

// Department Management API
export const departmentAPI = {
  // Get departments for a college
  getDepartments: (collegeId: string) =>
    apiCall(`/departments?collegeId=${encodeURIComponent(collegeId)}`),

  // Create department
  createDepartment: (departmentData: any) =>
    apiCall('/departments', {
      method: 'POST',
      body: JSON.stringify(departmentData)
    }),

  // Update department
  updateDepartment: (departmentId: string, departmentData: any) =>
    apiCall(`/departments/${departmentId}`, {
      method: 'PUT',
      body: JSON.stringify(departmentData)
    }),

  // Delete department
  deleteDepartment: (departmentId: string) =>
    apiCall(`/departments/${departmentId}`, {
      method: 'DELETE'
    }),
};

// Subject Management API
export const subjectAPI = {
  // Get subjects for a department
  getSubjects: (departmentId: string) =>
    apiCall(`/subjects?departmentId=${encodeURIComponent(departmentId)}`),

  // Create subject
  createSubject: (subjectData: any) =>
    apiCall('/subjects', {
      method: 'POST',
      body: JSON.stringify(subjectData)
    }),

  // Update subject
  updateSubject: (subjectId: string, subjectData: any) =>
    apiCall(`/subjects/${subjectId}`, {
      method: 'PUT',
      body: JSON.stringify(subjectData)
    }),

  // Delete subject
  deleteSubject: (subjectId: string) =>
    apiCall(`/subjects/${subjectId}`, {
      method: 'DELETE'
    }),
};

// Attendance Management API
export const attendanceAPI = {
  // Get attendance records
  getAttendance: (filters: {
    studentId?: string;
    subjectId?: string;
    dateFrom?: string;
    dateTo?: string;
  }) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    return apiCall(`/attendance?${params.toString()}`);
  },

  // Mark attendance (manual or AI)
  markAttendance: (attendanceData: any) =>
    apiCall('/attendance', {
      method: 'POST',
      body: JSON.stringify(attendanceData)
    }),

  // Update attendance record
  updateAttendance: (recordId: string, attendanceData: any) =>
    apiCall(`/attendance/${recordId}`, {
      method: 'PUT',
      body: JSON.stringify(attendanceData)
    }),

  // Get attendance statistics
  getAttendanceStats: (studentId: string, subjectId?: string) => {
    const params = new URLSearchParams({ studentId });
    if (subjectId) params.append('subjectId', subjectId);
    return apiCall(`/attendance/stats?${params.toString()}`);
  },
};

// Analytics API
export const analyticsAPI = {
  // Get college-wide analytics
  getCollegeAnalytics: (collegeId: string) =>
    apiCall(`/analytics/college/${collegeId}`),

  // Get department analytics
  getDepartmentAnalytics: (departmentId: string) =>
    apiCall(`/analytics/department/${departmentId}`),

  // Get teacher analytics
  getTeacherAnalytics: (teacherId: string) =>
    apiCall(`/analytics/teacher/${teacherId}`),

  // Get student analytics
  getStudentAnalytics: (studentId: string) =>
    apiCall(`/analytics/student/${studentId}`),
};