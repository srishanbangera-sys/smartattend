import { useState, useEffect, useCallback } from 'react';
import { DataService } from '../lib/dataService';
import { User, College, Department, Subject, AttendanceRecord, AttendanceStats } from '../src/types/index';

interface AppDataState {
  users: User[];
  colleges: College[];
  departments: Department[];
  subjects: Subject[];
  attendanceRecords: AttendanceRecord[];
  loading: {
    users: boolean;
    colleges: boolean;
    departments: boolean;
    subjects: boolean;
    attendance: boolean;
  };
  error: string | null;
}

export function useAppData(currentUser: User | null) {
  const [state, setState] = useState<AppDataState>({
    users: [],
    colleges: [],
    departments: [],
    subjects: [],
    attendanceRecords: [],
    loading: {
      users: false,
      colleges: false,
      departments: false,
      subjects: false,
      attendance: false,
    },
    error: null,
  });

  const setLoading = useCallback((key: keyof AppDataState['loading'], value: boolean) => {
    setState(prev => ({
      ...prev,
      loading: {
        ...prev.loading,
        [key]: value,
      },
    }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState(prev => ({ ...prev, error }));
  }, []);

  // Load data functions
  const loadUsers = useCallback(async (collegeId: string) => {
    if (!collegeId) return;

    setLoading('users', true);
    setError(null);
    try {
      const users = await DataService.getUsers(collegeId);
      setState(prev => ({ ...prev, users }));
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Failed to load users');
    } finally {
      setLoading('users', false);
    }
  }, [setLoading, setError]);

  const loadColleges = useCallback(async () => {
    setLoading('colleges', true);
    setError(null);
    try {
      const colleges = await DataService.getColleges();
      setState(prev => ({ ...prev, colleges }));
    } catch (error) {
      console.error('Error loading colleges:', error);
      setError('Failed to load colleges');
    } finally {
      setLoading('colleges', false);
    }
  }, [setLoading, setError]);

  const loadDepartments = useCallback(async (collegeId: string) => {
    if (!collegeId) return;

    setLoading('departments', true);
    setError(null);
    try {
      const departments = await DataService.getDepartments(collegeId);
      setState(prev => ({ ...prev, departments }));
    } catch (error) {
      console.error('Error loading departments:', error);
      setError('Failed to load departments');
    } finally {
      setLoading('departments', false);
    }
  }, [setLoading, setError]);

  const loadSubjects = useCallback(async (departmentId?: string) => {
    if (!departmentId) return;

    setLoading('subjects', true);
    setError(null);
    try {
      const subjects = await DataService.getSubjects(departmentId);
      setState(prev => ({ ...prev, subjects }));
    } catch (error) {
      console.error('Error loading subjects:', error);
      setError('Failed to load subjects');
    } finally {
      setLoading('subjects', false);
    }
  }, [setLoading, setError]);

  const loadAttendance = useCallback(async (filters: {
    studentId?: string;
    subjectId?: string;
    dateFrom?: string;
    dateTo?: string;
  }) => {
    setLoading('attendance', true);
    setError(null);
    try {
      const attendanceRecords = await DataService.getAttendance(filters);
      setState(prev => ({ ...prev, attendanceRecords }));
    } catch (error) {
      console.error('Error loading attendance:', error);
      setError('Failed to load attendance');
    } finally {
      setLoading('attendance', false);
    }
  }, [setLoading, setError]);

  // CRUD operations
  const createUser = useCallback(async (userData: Omit<User, 'id'>) => {
    setError(null);
    try {
      const newUser = await DataService.createUser(userData);
      if (newUser) {
        setState(prev => ({ ...prev, users: [...prev.users, newUser] }));
        return newUser;
      }
      throw new Error('Failed to create user');
    } catch (error) {
      console.error('Error creating user:', error);
      setError('Failed to create user');
      return null;
    }
  }, [setError]);

  const updateUser = useCallback(async (userId: string, userData: Partial<User>) => {
    setError(null);
    try {
      const updatedUser = await DataService.updateUser(userId, userData);
      if (updatedUser) {
        setState(prev => ({
          ...prev,
          users: prev.users.map(user =>
            user.id === userId ? updatedUser : user
          ),
        }));
        return updatedUser;
      }
      throw new Error('Failed to update user');
    } catch (error) {
      console.error('Error updating user:', error);
      setError('Failed to update user');
      return null;
    }
  }, [setError]);

  const deleteUser = useCallback(async (userId: string) => {
    setError(null);
    try {
      const success = await DataService.deleteUser(userId);
      if (success) {
        setState(prev => ({
          ...prev,
          users: prev.users.filter(user => user.id !== userId),
        }));
        return true;
      }
      throw new Error('Failed to delete user');
    } catch (error) {
      console.error('Error deleting user:', error);
      setError('Failed to delete user');
      return false;
    }
  }, [setError]);

  const createSubject = useCallback(async (subjectData: Omit<Subject, 'id'>) => {
    setError(null);
    try {
      const newSubject = await DataService.createSubject(subjectData);
      if (newSubject) {
        setState(prev => ({ ...prev, subjects: [...prev.subjects, newSubject] }));
        return newSubject;
      }
      throw new Error('Failed to create subject');
    } catch (error) {
      console.error('Error creating subject:', error);
      setError('Failed to create subject');
      return null;
    }
  }, [setError]);

  const deleteSubject = useCallback(async (subjectId: string) => {
    setError(null);
    try {
      const success = await DataService.deleteSubject(subjectId);
      if (success) {
        setState(prev => ({
          ...prev,
          subjects: prev.subjects.filter(subject => subject.id !== subjectId),
        }));
        return true;
      }
      throw new Error('Failed to delete subject');
    } catch (error) {
      console.error('Error deleting subject:', error);
      setError('Failed to delete subject');
      return false;
    }
  }, [setError]);

  const markAttendance = useCallback(async (attendanceData: any) => {
    setError(null);
    try {
      const result = await DataService.markAttendance(attendanceData);
      if (result) {
        // Refresh attendance data
        if (currentUser) {
          const filters = currentUser.role === 'student'
            ? { studentId: currentUser.id }
            : {};
          loadAttendance(filters);
        }
        return result;
      }
      throw new Error('Failed to mark attendance');
    } catch (error) {
      console.error('Error marking attendance:', error);
      setError('Failed to mark attendance');
      return null;
    }
  }, [setError, loadAttendance, currentUser]);

  // Load initial data when user changes
  useEffect(() => {
    if (!currentUser) return;

    loadColleges();
    loadUsers(currentUser.collegeId);
    loadDepartments(currentUser.collegeId);

    if (currentUser.departmentId) {
      loadSubjects(currentUser.departmentId);
    }

    // Load attendance based on role
    if (currentUser.role === 'student') {
      loadAttendance({ studentId: currentUser.id });
    } else if (currentUser.role === 'teacher' && currentUser.departmentId) {
      // Load attendance for department students
      loadAttendance({});
    }
  }, [currentUser, loadColleges, loadUsers, loadDepartments, loadSubjects, loadAttendance]);

  // Computed values
  const getDepartmentUsers = useCallback((departmentId: string, role?: string) => {
    return state.users.filter(user => {
      const matchesDepartment = user.departmentId === departmentId;
      const matchesRole = !role || user.role === role;
      return matchesDepartment && matchesRole;
    });
  }, [state.users]);

  const getTeacherSubjects = useCallback((teacherId: string) => {
    return state.subjects.filter(subject => subject.teacherId === teacherId);
  }, [state.subjects]);

  const getUserAttendanceStats = useCallback(async (studentId: string, subjectId?: string): Promise<AttendanceStats | null> => {
    return DataService.getAttendanceStats(studentId, subjectId);
  }, []);

  return {
    ...state,
    // Actions
    loadUsers,
    loadColleges,
    loadDepartments,
    loadSubjects,
    loadAttendance,
    createUser,
    updateUser,
    deleteUser,
    createSubject,
    deleteSubject,
    markAttendance,
    // Computed values
    getDepartmentUsers,
    getTeacherSubjects,
    getUserAttendanceStats,
    // Utils
    setError,
  };
}