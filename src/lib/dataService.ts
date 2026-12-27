import { userAPI, collegeAPI, departmentAPI, subjectAPI, attendanceAPI } from './api';
import { User, College, Department, Subject, AttendanceRecord, AttendanceStats } from '../../types';

export class DataService {
  // User data
  static async getUsers(collegeId: string): Promise<User[]> {
    try {
      const response = await userAPI.getUsers(collegeId);
      return response.users || [];
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  }

  static async createUser(userData: Omit<User, 'id'>): Promise<User | null> {
    try {
      const response = await userAPI.createUser(userData);
      return response.user;
    } catch (error) {
      console.error('Error creating user:', error);
      return null;
    }
  }

  static async updateUser(userId: string, userData: Partial<User>): Promise<User | null> {
    try {
      const response = await userAPI.updateUser(userId, userData);
      return response.user;
    } catch (error) {
      console.error('Error updating user:', error);
      return null;
    }
  }

  static async deleteUser(userId: string): Promise<boolean> {
    try {
      await userAPI.deleteUser(userId);
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  }

  static async login(email: string, collegeId: string): Promise<User | null> {
    try {
      const response = await userAPI.login(email, collegeId);
      return response.user;
    } catch (error) {
      console.error('Error logging in:', error);
      return null;
    }
  }

  // College data
  static async getColleges(): Promise<College[]> {
    try {
      const response = await collegeAPI.getColleges();
      return response.colleges || [];
    } catch (error) {
      console.error('Error fetching colleges:', error);
      return [];
    }
  }

  static async getCollege(collegeId: string): Promise<College | null> {
    try {
      const response = await collegeAPI.getCollege(collegeId);
      return response.college;
    } catch (error) {
      console.error('Error fetching college:', error);
      return null;
    }
  }

  // Department data
  static async getDepartments(collegeId: string): Promise<Department[]> {
    try {
      const response = await departmentAPI.getDepartments(collegeId);
      return response.departments || [];
    } catch (error) {
      console.error('Error fetching departments:', error);
      return [];
    }
  }

  static async createDepartment(departmentData: Omit<Department, 'id'>): Promise<Department | null> {
    try {
      const response = await departmentAPI.createDepartment(departmentData);
      return response.department;
    } catch (error) {
      console.error('Error creating department:', error);
      return null;
    }
  }

  // Subject data
  static async getSubjects(departmentId: string): Promise<Subject[]> {
    try {
      const response = await subjectAPI.getSubjects(departmentId);
      return response.subjects || [];
    } catch (error) {
      console.error('Error fetching subjects:', error);
      return [];
    }
  }

  static async createSubject(subjectData: Omit<Subject, 'id'>): Promise<Subject | null> {
    try {
      const response = await subjectAPI.createSubject(subjectData);
      return response.subject;
    } catch (error) {
      console.error('Error creating subject:', error);
      return null;
    }
  }

  static async deleteSubject(subjectId: string): Promise<boolean> {
    try {
      await subjectAPI.deleteSubject(subjectId);
      return true;
    } catch (error) {
      console.error('Error deleting subject:', error);
      return false;
    }
  }

  // Attendance data
  static async getAttendance(filters: {
    studentId?: string;
    subjectId?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<AttendanceRecord[]> {
    try {
      const response = await attendanceAPI.getAttendance(filters);
      return response.attendanceRecords || [];
    } catch (error) {
      console.error('Error fetching attendance:', error);
      return [];
    }
  }

  static async markAttendance(attendanceData: any): Promise<AttendanceRecord | AttendanceRecord[] | null> {
    try {
      const response = await attendanceAPI.markAttendance(attendanceData);
      return response.attendanceRecord || response.attendanceRecords;
    } catch (error) {
      console.error('Error marking attendance:', error);
      return null;
    }
  }

  static async getAttendanceStats(studentId: string, subjectId?: string): Promise<AttendanceStats | null> {
    try {
      const response = await attendanceAPI.getAttendanceStats(studentId, subjectId);
      return {
        totalClasses: response.totalClasses,
        attendedClasses: response.attendedClasses,
        percentage: response.percentage,
        subjectWise: response.subjectWise
      };
    } catch (error) {
      console.error('Error fetching attendance stats:', error);
      return null;
    }
  }

  // Utility functions
  static async getDepartmentSubjects(departmentId: string): Promise<Subject[]> {
    return this.getSubjects(departmentId);
  }

  static async getDepartmentUsers(collegeId: string, departmentId?: string, role?: string): Promise<User[]> {
    const users = await this.getUsers(collegeId);
    return users.filter(user => {
      const matchesDepartment = !departmentId || user.departmentId === departmentId;
      const matchesRole = !role || user.role === role;
      return matchesDepartment && matchesRole;
    });
  }

  // Weekly attendance data for line chart
  static async getWeeklyAttendanceData(studentId: string) {
    const weekData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      if (date.getDay() === 0 || date.getDay() === 6) {
        continue; // Skip weekends
      }

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      const dayRecords = await this.getAttendance({
        studentId,
        dateFrom: dateStr,
        dateTo: dateStr
      });

      const totalClasses = dayRecords.length;
      const attendedClasses = dayRecords.filter(record =>
        record.status === 'present' || record.status === 'late'
      ).length;

      weekData.push({
        date: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        percentage: totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 0,
        present: attendedClasses,
        total: totalClasses
      });
    }

    return weekData;
  }
}