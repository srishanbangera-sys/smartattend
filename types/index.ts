export interface User {
  id: string;
  name: string;
  email: string;
  role: 'principal' | 'hod' | 'teacher' | 'student';
  collegeId: string;
  departmentId?: string;
  profileImage?: string;
}

export interface College {
  id: string;
  name: string;
  address: string;
  contactEmail: string;
  principalId: string;
}

export interface Department {
  id: string;
  name: string;
  collegeId: string;
  hodId: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  departmentId: string;
  teacherId: string;
  credits: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  subjectId: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  markedBy: string;
  timestamp: string;
  isManual: boolean;
}

export interface Student extends User {
  studentId: string;
  enrollmentYear: number;
  departmentId: string;
  semester: number;
}

export interface AttendanceStats {
  totalClasses: number;
  attendedClasses: number;
  percentage: number;
  subjectWise: {
    subjectId: string;
    subjectName: string;
    totalClasses: number;
    attendedClasses: number;
    percentage: number;
  }[];
}