import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Initialize default data on startup
const initializeDefaultData = async () => {
  try {
    // Check if colleges exist
    const colleges = await kv.get('colleges');
    if (!colleges) {
      const defaultColleges = [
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
      await kv.set('colleges', defaultColleges);
    }

    // Initialize departments
    const departments = await kv.get('departments');
    if (!departments) {
      const defaultDepartments = [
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
      await kv.set('departments', defaultDepartments);
    }

    // Initialize users
    const users = await kv.get('users');
    if (!users) {
      const defaultUsers = [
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
      await kv.set('users', defaultUsers);
    }

    // Initialize subjects
    const subjects = await kv.get('subjects');
    if (!subjects) {
      const defaultSubjects = [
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
      await kv.set('subjects', defaultSubjects);
    }

    // Initialize some mock attendance data
    const attendanceRecords = await kv.get('attendance_records');
    if (!attendanceRecords) {
      const mockRecords = [];
      const students = ['user-7', 'user-8'];
      const subjects = ['subject-1', 'subject-2', 'subject-3'];
      
      for (let day = 0; day < 30; day++) {
        const date = new Date();
        date.setDate(date.getDate() - day);
        
        // Skip weekends
        if (date.getDay() === 0 || date.getDay() === 6) continue;
        
        subjects.forEach(subjectId => {
          students.forEach(studentId => {
            // Random attendance with 80% present probability
            const isPresent = Math.random() > 0.2;
            const status = isPresent ? 'present' : Math.random() > 0.7 ? 'late' : 'absent';
            
            mockRecords.push({
              id: `attendance-${studentId}-${subjectId}-${date.toISOString().split('T')[0]}`,
              studentId,
              subjectId,
              date: date.toISOString().split('T')[0],
              status,
              markedBy: 'user-5',
              timestamp: date.toISOString(),
              isManual: Math.random() > 0.9
            });
          });
        });
      }
      
      await kv.set('attendance_records', mockRecords);
    }

    console.log('Default data initialized successfully');
  } catch (error) {
    console.error('Error initializing default data:', error);
  }
};

// Initialize data on startup
initializeDefaultData();

// Health check endpoint
app.get("/make-server-41be7d51/health", (c) => {
  return c.json({ status: "ok" });
});

// Authentication endpoints
app.post("/make-server-41be7d51/auth/login", async (c) => {
  try {
    const { email, collegeId } = await c.req.json();
    
    const users = await kv.get('users') || [];
    const user = users.find((u: any) => u.email === email && u.collegeId === collegeId);
    
    if (user) {
      return c.json({ user });
    } else {
      return c.json({ error: 'Invalid email or college selection' }, 401);
    }
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ error: 'Login failed' }, 500);
  }
});

// User endpoints
app.get("/make-server-41be7d51/users", async (c) => {
  try {
    const collegeId = c.req.query('collegeId');
    const users = await kv.get('users') || [];
    
    if (collegeId) {
      const filteredUsers = users.filter((u: any) => u.collegeId === collegeId);
      return c.json({ users: filteredUsers });
    }
    
    return c.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    return c.json({ error: 'Failed to get users' }, 500);
  }
});

app.post("/make-server-41be7d51/users", async (c) => {
  try {
    const userData = await c.req.json();
    const users = await kv.get('users') || [];
    
    const newUser = {
      id: `user-${Date.now()}`,
      ...userData,
    };
    
    users.push(newUser);
    await kv.set('users', users);
    
    return c.json({ user: newUser });
  } catch (error) {
    console.error('Create user error:', error);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

app.put("/make-server-41be7d51/users/:id", async (c) => {
  try {
    const userId = c.req.param('id');
    const userData = await c.req.json();
    const users = await kv.get('users') || [];
    
    const userIndex = users.findIndex((u: any) => u.id === userId);
    if (userIndex === -1) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    users[userIndex] = { ...users[userIndex], ...userData };
    await kv.set('users', users);
    
    return c.json({ user: users[userIndex] });
  } catch (error) {
    console.error('Update user error:', error);
    return c.json({ error: 'Failed to update user' }, 500);
  }
});

app.delete("/make-server-41be7d51/users/:id", async (c) => {
  try {
    const userId = c.req.param('id');
    const users = await kv.get('users') || [];
    
    const filteredUsers = users.filter((u: any) => u.id !== userId);
    await kv.set('users', filteredUsers);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Delete user error:', error);
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

// College endpoints
app.get("/make-server-41be7d51/colleges", async (c) => {
  try {
    const colleges = await kv.get('colleges') || [];
    return c.json({ colleges });
  } catch (error) {
    console.error('Get colleges error:', error);
    return c.json({ error: 'Failed to get colleges' }, 500);
  }
});

app.get("/make-server-41be7d51/colleges/:id", async (c) => {
  try {
    const collegeId = c.req.param('id');
    const colleges = await kv.get('colleges') || [];
    const college = colleges.find((c: any) => c.id === collegeId);
    
    if (!college) {
      return c.json({ error: 'College not found' }, 404);
    }
    
    return c.json({ college });
  } catch (error) {
    console.error('Get college error:', error);
    return c.json({ error: 'Failed to get college' }, 500);
  }
});

// Department endpoints
app.get("/make-server-41be7d51/departments", async (c) => {
  try {
    const collegeId = c.req.query('collegeId');
    const departments = await kv.get('departments') || [];
    
    if (collegeId) {
      const filteredDepartments = departments.filter((d: any) => d.collegeId === collegeId);
      return c.json({ departments: filteredDepartments });
    }
    
    return c.json({ departments });
  } catch (error) {
    console.error('Get departments error:', error);
    return c.json({ error: 'Failed to get departments' }, 500);
  }
});

app.post("/make-server-41be7d51/departments", async (c) => {
  try {
    const departmentData = await c.req.json();
    const departments = await kv.get('departments') || [];
    
    const newDepartment = {
      id: `dept-${Date.now()}`,
      ...departmentData,
    };
    
    departments.push(newDepartment);
    await kv.set('departments', departments);
    
    return c.json({ department: newDepartment });
  } catch (error) {
    console.error('Create department error:', error);
    return c.json({ error: 'Failed to create department' }, 500);
  }
});

// Subject endpoints
app.get("/make-server-41be7d51/subjects", async (c) => {
  try {
    const departmentId = c.req.query('departmentId');
    const subjects = await kv.get('subjects') || [];
    
    if (departmentId) {
      const filteredSubjects = subjects.filter((s: any) => s.departmentId === departmentId);
      return c.json({ subjects: filteredSubjects });
    }
    
    return c.json({ subjects });
  } catch (error) {
    console.error('Get subjects error:', error);
    return c.json({ error: 'Failed to get subjects' }, 500);
  }
});

app.post("/make-server-41be7d51/subjects", async (c) => {
  try {
    const subjectData = await c.req.json();
    const subjects = await kv.get('subjects') || [];
    
    const newSubject = {
      id: `subject-${Date.now()}`,
      ...subjectData,
    };
    
    subjects.push(newSubject);
    await kv.set('subjects', subjects);
    
    return c.json({ subject: newSubject });
  } catch (error) {
    console.error('Create subject error:', error);
    return c.json({ error: 'Failed to create subject' }, 500);
  }
});

// Attendance endpoints
app.get("/make-server-41be7d51/attendance", async (c) => {
  try {
    const { studentId, subjectId, dateFrom, dateTo } = c.req.query();
    let attendanceRecords = await kv.get('attendance_records') || [];
    
    // Filter by studentId
    if (studentId) {
      attendanceRecords = attendanceRecords.filter((r: any) => r.studentId === studentId);
    }
    
    // Filter by subjectId
    if (subjectId) {
      attendanceRecords = attendanceRecords.filter((r: any) => r.subjectId === subjectId);
    }
    
    // Filter by date range
    if (dateFrom) {
      attendanceRecords = attendanceRecords.filter((r: any) => r.date >= dateFrom);
    }
    
    if (dateTo) {
      attendanceRecords = attendanceRecords.filter((r: any) => r.date <= dateTo);
    }
    
    return c.json({ attendanceRecords });
  } catch (error) {
    console.error('Get attendance error:', error);
    return c.json({ error: 'Failed to get attendance records' }, 500);
  }
});

app.post("/make-server-41be7d51/attendance", async (c) => {
  try {
    const attendanceData = await c.req.json();
    const attendanceRecords = await kv.get('attendance_records') || [];
    
    // Handle bulk attendance marking
    if (Array.isArray(attendanceData)) {
      const newRecords = attendanceData.map((record: any) => ({
        id: `attendance-${record.studentId}-${record.subjectId}-${record.date}`,
        timestamp: new Date().toISOString(),
        ...record,
      }));
      
      // Remove existing records for the same date/subject
      const filteredRecords = attendanceRecords.filter((r: any) => 
        !newRecords.some((nr: any) => 
          nr.studentId === r.studentId && 
          nr.subjectId === r.subjectId && 
          nr.date === r.date
        )
      );
      
      await kv.set('attendance_records', [...filteredRecords, ...newRecords]);
      return c.json({ attendanceRecords: newRecords });
    }
    
    // Handle single attendance record
    const newRecord = {
      id: `attendance-${attendanceData.studentId}-${attendanceData.subjectId}-${attendanceData.date}`,
      timestamp: new Date().toISOString(),
      ...attendanceData,
    };
    
    // Remove existing record for same student/subject/date
    const filteredRecords = attendanceRecords.filter((r: any) => 
      !(r.studentId === newRecord.studentId && 
        r.subjectId === newRecord.subjectId && 
        r.date === newRecord.date)
    );
    
    filteredRecords.push(newRecord);
    await kv.set('attendance_records', filteredRecords);
    
    return c.json({ attendanceRecord: newRecord });
  } catch (error) {
    console.error('Mark attendance error:', error);
    return c.json({ error: 'Failed to mark attendance' }, 500);
  }
});

// Attendance statistics endpoint
app.get("/make-server-41be7d51/attendance/stats", async (c) => {
  try {
    const { studentId, subjectId } = c.req.query();
    
    if (!studentId) {
      return c.json({ error: 'Student ID is required' }, 400);
    }
    
    const attendanceRecords = await kv.get('attendance_records') || [];
    const subjects = await kv.get('subjects') || [];
    
    let relevantRecords = attendanceRecords.filter((r: any) => r.studentId === studentId);
    
    if (subjectId) {
      relevantRecords = relevantRecords.filter((r: any) => r.subjectId === subjectId);
    }
    
    const totalClasses = relevantRecords.length;
    const attendedClasses = relevantRecords.filter((r: any) => 
      r.status === 'present' || r.status === 'late'
    ).length;
    
    const percentage = totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 0;
    
    // Subject-wise breakdown
    const subjectWise = subjects.map((subject: any) => {
      const subjectRecords = attendanceRecords.filter((r: any) => 
        r.studentId === studentId && r.subjectId === subject.id
      );
      const subjectTotal = subjectRecords.length;
      const subjectAttended = subjectRecords.filter((r: any) => 
        r.status === 'present' || r.status === 'late'
      ).length;
      
      return {
        subjectId: subject.id,
        subjectName: subject.name,
        totalClasses: subjectTotal,
        attendedClasses: subjectAttended,
        percentage: subjectTotal > 0 ? (subjectAttended / subjectTotal) * 100 : 0
      };
    }).filter((s: any) => s.totalClasses > 0);
    
    return c.json({
      totalClasses,
      attendedClasses,
      percentage,
      subjectWise
    });
  } catch (error) {
    console.error('Get attendance stats error:', error);
    return c.json({ error: 'Failed to get attendance statistics' }, 500);
  }
});

// Analytics endpoints
app.get("/make-server-41be7d51/analytics/college/:id", async (c) => {
  try {
    const collegeId = c.req.param('id');
    const users = await kv.get('users') || [];
    const attendanceRecords = await kv.get('attendance_records') || [];
    
    const collegeUsers = users.filter((u: any) => u.collegeId === collegeId);
    const students = collegeUsers.filter((u: any) => u.role === 'student');
    
    let totalPresent = 0;
    let totalClasses = 0;
    
    students.forEach((student: any) => {
      const studentRecords = attendanceRecords.filter((r: any) => r.studentId === student.id);
      totalClasses += studentRecords.length;
      totalPresent += studentRecords.filter((r: any) => r.status === 'present' || r.status === 'late').length;
    });
    
    const overallPercentage = totalClasses > 0 ? (totalPresent / totalClasses) * 100 : 0;
    
    return c.json({
      totalStudents: students.length,
      totalTeachers: collegeUsers.filter((u: any) => u.role === 'teacher').length,
      overallAttendance: overallPercentage,
      totalClasses,
      totalPresent
    });
  } catch (error) {
    console.error('Get college analytics error:', error);
    return c.json({ error: 'Failed to get college analytics' }, 500);
  }
});

Deno.serve(app.fetch);