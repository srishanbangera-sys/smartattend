import { User, College, Department, Subject, AttendanceRecord, Student, AttendanceStats } from '../../types';

export const mockColleges: College[] = [
  {
    id: 'college-1',
    name: 'Tech Institute of Excellence',
    address: '123 University Ave, Tech City',
    contactEmail: 'admin@techexcellence.edu',
    principalId: 'user-1'
  },
  {
    id: 'college-2',
    name: 'Global Engineering College',
    address: '456 Innovation Blvd, Metro City',
    contactEmail: 'info@globaleng.edu',
    principalId: 'user-10'
  }
];

export const mockDepartments: Department[] = [
  {
    id: 'dept-1',
    name: 'Computer Science & Engineering',
    collegeId: 'college-1',
    hodId: 'user-2'
  },
  {
    id: 'dept-2',
    name: 'Electrical Engineering',
    collegeId: 'college-1',
    hodId: 'user-3'
  },
  {
    id: 'dept-3',
    name: 'Mechanical Engineering',
    collegeId: 'college-1',
    hodId: 'user-4'
  }
];

export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Dr. Sarah Wilson',
    email: 'principal@techexcellence.edu',
    role: 'principal',
    collegeId: 'college-1'
  },
  {
    id: 'user-2',
    name: 'Dr. Michael Chen',
    email: 'hod.cse@techexcellence.edu',
    role: 'hod',
    collegeId: 'college-1',
    departmentId: 'dept-1'
  },
  {
    id: 'user-3',
    name: 'Dr. Emily Johnson',
    email: 'hod.ee@techexcellence.edu',
    role: 'hod',
    collegeId: 'college-1',
    departmentId: 'dept-2'
  },
  {
    id: 'user-5',
    name: 'Prof. David Smith',
    email: 'david.smith@techexcellence.edu',
    role: 'teacher',
    collegeId: 'college-1',
    departmentId: 'dept-1'
  },
  {
    id: 'user-6',
    name: 'Dr. Lisa Anderson',
    email: 'lisa.anderson@techexcellence.edu',
    role: 'teacher',
    collegeId: 'college-1',
    departmentId: 'dept-1'
  },
  {
    id: 'user-7',
    name: 'John Doe',
    email: 'john.doe@student.techexcellence.edu',
    role: 'student',
    collegeId: 'college-1',
    departmentId: 'dept-1'
  },
  {
    id: 'user-8',
    name: 'Jane Smith',
    email: 'jane.smith@student.techexcellence.edu',
    role: 'student',
    collegeId: 'college-1',
    departmentId: 'dept-1'
  }
];

export const mockSubjects: Subject[] = [
  {
    id: 'subject-1',
    name: 'Data Structures and Algorithms',
    code: 'CS301',
    departmentId: 'dept-1',
    teacherId: 'user-5',
    credits: 4
  },
  {
    id: 'subject-2',
    name: 'Database Management Systems',
    code: 'CS302',
    departmentId: 'dept-1',
    teacherId: 'user-6',
    credits: 3
  },
  {
    id: 'subject-3',
    name: 'Machine Learning',
    code: 'CS401',
    departmentId: 'dept-1',
    teacherId: 'user-5',
    credits: 4
  }
];

// Generate mock attendance data for the last 30 days
export const generateMockAttendanceData = (): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const students = mockUsers.filter(u => u.role === 'student');
  const subjects = mockSubjects;

  for (let day = 0; day < 30; day++) {
    const date = new Date();
    date.setDate(date.getDate() - day);

    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    subjects.forEach(subject => {
      students.forEach(student => {
        // Random attendance with 80% present probability
        const isPresent = Math.random() > 0.2;
        const status = isPresent ? 'present' : Math.random() > 0.7 ? 'late' : 'absent';

        records.push({
          id: `attendance-${student.id}-${subject.id}-${date.toISOString().split('T')[0]}`,
          studentId: student.id,
          subjectId: subject.id,
          date: date.toISOString().split('T')[0],
          status: status as 'present' | 'absent' | 'late',
          markedBy: subject.teacherId,
          timestamp: date.toISOString(),
          isManual: Math.random() > 0.9 // 10% manual entries
        });
      });
    });
  }

  return records;
};

export const mockAttendanceRecords = generateMockAttendanceData();

export const calculateAttendanceStats = (studentId: string, subjectId?: string): AttendanceStats => {
  let relevantRecords = mockAttendanceRecords.filter(record => record.studentId === studentId);

  if (subjectId) {
    relevantRecords = relevantRecords.filter(record => record.subjectId === subjectId);
  }

  const totalClasses = relevantRecords.length;
  const attendedClasses = relevantRecords.filter(record =>
    record.status === 'present' || record.status === 'late'
  ).length;

  const percentage = totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 0;

  const subjectWise = mockSubjects.map(subject => {
    const subjectRecords = mockAttendanceRecords.filter(record =>
      record.studentId === studentId && record.subjectId === subject.id
    );
    const subjectTotal = subjectRecords.length;
    const subjectAttended = subjectRecords.filter(record =>
      record.status === 'present' || record.status === 'late'
    ).length;

    return {
      subjectId: subject.id,
      subjectName: subject.name,
      totalClasses: subjectTotal,
      attendedClasses: subjectAttended,
      percentage: subjectTotal > 0 ? (subjectAttended / subjectTotal) * 100 : 0
    };
  });

  return {
    totalClasses,
    attendedClasses,
    percentage,
    subjectWise
  };
};

// Get weekly attendance data for line chart
export const getWeeklyAttendanceData = (studentId: string) => {
  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    if (date.getDay() === 0 || date.getDay() === 6) {
      continue; // Skip weekends
    }

    const dayRecords = mockAttendanceRecords.filter(record =>
      record.studentId === studentId &&
      record.date === date.toISOString().split('T')[0]
    );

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
};