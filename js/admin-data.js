// Admin Data Layer - PBL Management System
// Handles all admin-related data initialization and management with LocalStorage

class AdminDataManager {
    constructor() {
        this.version = 'admin_data_v3.0';
        this.init();
    }

    init() {
        // Check if data needs reinitialization
        const storedVersion = localStorage.getItem('admin_data_version');
        if (storedVersion !== this.version) {
            this.initializeAllData();
            localStorage.setItem('admin_data_version', this.version);
        }
    }

    initializeAllData() {
        this.initializeDepartmentInstructors();
        this.initializeSchedules();
        this.initializeEvaluations();
        this.initializeAdminNotifications();
        this.initializeFeedback();
        this.initializeInstructors();
    }

    // ========== DEPARTMENT INSTRUCTOR MAPPING ==========
    initializeDepartmentInstructors() {
        // Initialize department to instructor mapping (one instructor per department)
        if (!localStorage.getItem('department_instructors')) {
            // Start with empty mapping - admin will assign instructors
            const deptInstructors = {};
            localStorage.setItem('department_instructors', JSON.stringify(deptInstructors));
        }
    }

    getDepartmentInstructors() {
        return JSON.parse(localStorage.getItem('department_instructors')) || {};
    }

    assignInstructorToDepartment(department, instructor) {
        const deptInstructors = this.getDepartmentInstructors();
        deptInstructors[department] = instructor;
        localStorage.setItem('department_instructors', JSON.stringify(deptInstructors));
    }

    getInstructorForDepartment(department) {
        const deptInstructors = this.getDepartmentInstructors();
        return deptInstructors[department] || null;
    }

    // ========== SCHEDULES ==========
    initializeSchedules() {
        if (!localStorage.getItem('admin_schedules')) {
            const schedules = [
                {
                    id: 'SCH-001',
                    title: 'Project Proposal Presentation',
                    date: this.getFutureDate(2),
                    time: '10:00 AM - 12:00 PM',
                    room: 'Room 301, CS Building',
                    instructor: 'Dr. Ahmed Hassan',
                    instructorId: 'INST-001',
                    department: 'BSIT',
                    type: 'Proposal Defense',
                    status: 'Scheduled',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'SCH-002',
                    title: 'Mid-Term Evaluation',
                    date: this.getFutureDate(7),
                    time: '02:00 PM - 04:00 PM',
                    room: 'Room 202, Engineering Block',
                    instructor: 'Dr. Sarah Johnson',
                    instructorId: 'INST-002',
                    department: 'BSAI',
                    type: 'Mid Evaluation',
                    status: 'Scheduled',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'SCH-003',
                    title: 'Final Presentation - BSSE Groups',
                    date: this.getFutureDate(14),
                    time: '09:00 AM - 01:00 PM',
                    room: 'Main Auditorium',
                    instructor: 'Prof. Michael Chen',
                    instructorId: 'INST-003',
                    department: 'BSSE',
                    type: 'Final Defense',
                    status: 'Scheduled',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'SCH-004',
                    title: 'Group Formation Workshop',
                    date: this.getFutureDate(1),
                    time: '11:00 AM - 12:30 PM',
                    room: 'Conference Room B',
                    instructor: 'Dr. Emily Brown',
                    instructorId: 'INST-004',
                    department: 'BSRO',
                    type: 'Workshop',
                    status: 'Scheduled',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'SCH-005',
                    title: 'Progress Review - BSCBS',
                    date: this.getFutureDate(5),
                    time: '03:00 PM - 05:00 PM',
                    room: 'Lab 105',
                    instructor: 'Dr. James Wilson',
                    instructorId: 'INST-005',
                    department: 'BSCBS',
                    type: 'Progress Review',
                    status: 'Scheduled',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('admin_schedules', JSON.stringify(schedules));
        }
    }

    getSchedules() {
        return JSON.parse(localStorage.getItem('admin_schedules')) || [];
    }

    saveSchedules(schedules) {
        localStorage.setItem('admin_schedules', JSON.stringify(schedules));
    }

    addSchedule(schedule) {
        const schedules = this.getSchedules();
        schedule.id = 'SCH-' + String(schedules.length + 1).padStart(3, '0');
        schedule.createdAt = new Date().toISOString();
        schedules.push(schedule);
        this.saveSchedules(schedules);
        return schedule;
    }

    updateSchedule(id, updatedData) {
        const schedules = this.getSchedules();
        const index = schedules.findIndex(s => s.id === id);
        if (index !== -1) {
            schedules[index] = { ...schedules[index], ...updatedData };
            this.saveSchedules(schedules);
            return schedules[index];
        }
        return null;
    }

    deleteSchedule(id) {
        let schedules = this.getSchedules();
        schedules = schedules.filter(s => s.id !== id);
        this.saveSchedules(schedules);
    }

    // ========== EVALUATIONS ==========
    initializeEvaluations() {
        if (!localStorage.getItem('admin_evaluations')) {
            const evaluations = [
                {
                    id: 'EVAL-001',
                    groupId: 'GRP-BSIT-001',
                    groupName: 'Tech Innovators',
                    instructorId: 'INST-001',
                    instructorName: 'Dr. Ahmed Hassan',
                    department: 'BSIT',
                    type: 'Proposal Evaluation',
                    title: 'AI-Powered Campus Navigation System',
                    marks: 85,
                    maxMarks: 100,
                    grade: 'A',
                    status: 'Approved',
                    remarks: 'Excellent proposal with clear objectives and methodology.',
                    submittedDate: this.getPastDate(5),
                    reviewedDate: this.getPastDate(3)
                },
                {
                    id: 'EVAL-002',
                    groupId: 'GRP-BSAI-001',
                    groupName: 'AI Visionaries',
                    instructorId: 'INST-002',
                    instructorName: 'Dr. Sarah Johnson',
                    department: 'BSAI',
                    type: 'Mid Evaluation',
                    title: 'Deep Learning for Medical Diagnosis',
                    marks: 78,
                    maxMarks: 100,
                    grade: 'B+',
                    status: 'Approved',
                    remarks: 'Good progress but needs more testing data.',
                    submittedDate: this.getPastDate(8),
                    reviewedDate: this.getPastDate(6)
                },
                {
                    id: 'EVAL-003',
                    groupId: 'GRP-BSSE-001',
                    groupName: 'Code Warriors',
                    instructorId: 'INST-003',
                    instructorName: 'Prof. Michael Chen',
                    department: 'BSSE',
                    type: 'Final Evaluation',
                    title: 'Blockchain-Based Voting System',
                    marks: 92,
                    maxMarks: 100,
                    grade: 'A+',
                    status: 'Approved',
                    remarks: 'Outstanding implementation and presentation.',
                    submittedDate: this.getPastDate(10),
                    reviewedDate: this.getPastDate(8)
                },
                {
                    id: 'EVAL-004',
                    groupId: 'GRP-BSRO-001',
                    groupName: 'Robotics Masters',
                    instructorId: 'INST-004',
                    instructorName: 'Dr. Emily Brown',
                    department: 'BSRO',
                    type: 'Proposal Evaluation',
                    title: 'Autonomous Drone Delivery System',
                    marks: null,
                    maxMarks: 100,
                    grade: null,
                    status: 'Pending',
                    remarks: '',
                    submittedDate: this.getPastDate(2),
                    reviewedDate: null
                },
                {
                    id: 'EVAL-005',
                    groupId: 'GRP-BSCBS-001',
                    groupName: 'Cyber Defenders',
                    instructorId: 'INST-005',
                    instructorName: 'Dr. James Wilson',
                    department: 'BSCBS',
                    type: 'Mid Evaluation',
                    title: 'Network Intrusion Detection Using ML',
                    marks: null,
                    maxMarks: 100,
                    grade: null,
                    status: 'Pending',
                    remarks: '',
                    submittedDate: this.getPastDate(3),
                    reviewedDate: null
                },
                {
                    id: 'EVAL-006',
                    groupId: 'GRP-BSIT-002',
                    groupName: 'Data Miners',
                    instructorId: 'INST-001',
                    instructorName: 'Dr. Ahmed Hassan',
                    department: 'BSIT',
                    type: 'Proposal Evaluation',
                    title: 'Student Performance Analytics Dashboard',
                    marks: 72,
                    maxMarks: 100,
                    grade: 'B',
                    status: 'Rejected',
                    remarks: 'Scope too broad. Narrow down objectives and resubmit.',
                    submittedDate: this.getPastDate(7),
                    reviewedDate: this.getPastDate(5)
                },
                {
                    id: 'EVAL-007',
                    groupId: 'GRP-BSAI-002',
                    groupName: 'Neural Ninjas',
                    instructorId: 'INST-002',
                    instructorName: 'Dr. Sarah Johnson',
                    department: 'BSAI',
                    type: 'Final Evaluation',
                    title: 'Natural Language Processing for Chatbots',
                    marks: 88,
                    maxMarks: 100,
                    grade: 'A',
                    status: 'Approved',
                    remarks: 'Well-implemented with good user interface.',
                    submittedDate: this.getPastDate(12),
                    reviewedDate: this.getPastDate(10)
                },
                {
                    id: 'EVAL-008',
                    groupId: 'GRP-BSSE-002',
                    groupName: 'Agile Squad',
                    instructorId: 'INST-003',
                    instructorName: 'Prof. Michael Chen',
                    department: 'BSSE',
                    type: 'Proposal Evaluation',
                    title: 'Microservices Architecture for E-commerce',
                    marks: null,
                    maxMarks: 100,
                    grade: null,
                    status: 'Pending',
                    remarks: '',
                    submittedDate: this.getPastDate(1),
                    reviewedDate: null
                }
            ];
            localStorage.setItem('admin_evaluations', JSON.stringify(evaluations));
        }
    }

    getEvaluations() {
        return JSON.parse(localStorage.getItem('admin_evaluations')) || [];
    }

    saveEvaluations(evaluations) {
        localStorage.setItem('admin_evaluations', JSON.stringify(evaluations));
    }

    updateEvaluationStatus(id, status, remarks = '', marks = null, grade = null) {
        const evaluations = this.getEvaluations();
        const index = evaluations.findIndex(e => e.id === id);
        if (index !== -1) {
            evaluations[index].status = status;
            evaluations[index].remarks = remarks;
            if (marks !== null) evaluations[index].marks = marks;
            if (grade !== null) evaluations[index].grade = grade;
            evaluations[index].reviewedDate = new Date().toISOString();
            this.saveEvaluations(evaluations);
            return evaluations[index];
        }
        return null;
    }

    // ========== NOTIFICATIONS ==========
    initializeAdminNotifications() {
        if (!localStorage.getItem('admin_notifications')) {
            const notifications = [
                {
                    id: 'NOTIF-001',
                    title: 'New Schedule Uploaded',
                    message: 'Final presentation schedule for BSSE groups has been published.',
                    type: 'info',
                    audience: 'students',
                    targetDepartment: 'BSSE',
                    timestamp: this.getPastDate(1),
                    read: false,
                    source: 'admin'
                },
                {
                    id: 'NOTIF-002',
                    title: 'Evaluation Deadline Approaching',
                    message: 'Mid-term evaluations must be completed by March 15, 2026.',
                    type: 'warning',
                    audience: 'instructors',
                    targetDepartment: 'All',
                    timestamp: this.getPastDate(2),
                    read: false,
                    source: 'admin'
                },
                {
                    id: 'NOTIF-003',
                    title: 'New Group Approved',
                    message: 'Group "Cyber Defenders" (BSCBS) has been approved and assigned.',
                    type: 'success',
                    audience: 'all',
                    targetDepartment: 'BSCBS',
                    timestamp: this.getPastDate(3),
                    read: false,
                    source: 'admin'
                },
                {
                    id: 'NOTIF-004',
                    title: 'Final Results Submitted',
                    message: 'Dr. Sarah Johnson has submitted final evaluation results for BSAI groups.',
                    type: 'success',
                    audience: 'admin',
                    targetDepartment: 'BSAI',
                    timestamp: this.getPastDate(4),
                    read: false,
                    source: 'instructor'
                },
                {
                    id: 'NOTIF-005',
                    title: 'System Maintenance',
                    message: 'Scheduled maintenance on March 20, 2026 from 2:00 AM to 4:00 AM.',
                    type: 'warning',
                    audience: 'all',
                    targetDepartment: 'All',
                    timestamp: this.getPastDate(5),
                    read: true,
                    source: 'admin'
                },
                {
                    id: 'NOTIF-006',
                    title: 'New Feedback Received',
                    message: 'A student has submitted feedback regarding group allocation.',
                    type: 'info',
                    audience: 'admin',
                    targetDepartment: 'All',
                    timestamp: this.getPastDate(1),
                    read: false,
                    source: 'system'
                },
                {
                    id: 'NOTIF-007',
                    title: 'Proposal Submission Open',
                    message: 'Proposal submission for Phase 2 projects is now open until March 25.',
                    type: 'info',
                    audience: 'students',
                    targetDepartment: 'All',
                    timestamp: this.getPastDate(1),
                    read: false,
                    source: 'admin'
                }
            ];
            localStorage.setItem('admin_notifications', JSON.stringify(notifications));
        }
    }

    getAdminNotifications() {
        return JSON.parse(localStorage.getItem('admin_notifications')) || [];
    }

    saveAdminNotifications(notifications) {
        localStorage.setItem('admin_notifications', JSON.stringify(notifications));
    }

    addNotification(notification) {
        const notifications = this.getAdminNotifications();
        notification.id = 'NOTIF-' + Date.now();
        notification.timestamp = new Date().toISOString();
        notification.read = false;
        notifications.unshift(notification);
        this.saveAdminNotifications(notifications);
        return notification;
    }

    markNotificationAsRead(id) {
        const notifications = this.getAdminNotifications();
        const index = notifications.findIndex(n => n.id === id);
        if (index !== -1) {
            notifications[index].read = true;
            this.saveAdminNotifications(notifications);
        }
    }

    // ========== FEEDBACK ==========
    initializeFeedback() {
        if (!localStorage.getItem('admin_feedback')) {
            const feedback = [
                {
                    id: 'FB-001',
                    studentId: '001-IT',
                    studentName: 'Ahmed Khan',
                    department: 'BSIT',
                    type: 'Suggestion',
                    message: 'It would be helpful to have more detailed guidelines for the proposal format.',
                    status: 'Noted',
                    submittedDate: this.getPastDate(3),
                    adminResponse: ''
                },
                {
                    id: 'FB-002',
                    studentId: '015-AI',
                    studentName: 'Sarah Ali',
                    department: 'BSAI',
                    type: 'Complaint',
                    message: 'The evaluation deadline is too close to the midterm exams. Please extend it.',
                    status: 'Accepted',
                    submittedDate: this.getPastDate(5),
                    adminResponse: 'Deadline extended by one week as requested.'
                },
                {
                    id: 'FB-003',
                    studentId: '008-SE',
                    studentName: 'Usman Tariq',
                    department: 'BSSE',
                    type: 'Suggestion',
                    message: 'Can we have a peer review system before final submission?',
                    status: 'Noted',
                    submittedDate: this.getPastDate(2),
                    adminResponse: ''
                },
                {
                    id: 'FB-004',
                    studentId: '012-RO',
                    studentName: 'Fatima Hassan',
                    department: 'BSRO',
                    type: 'Complaint',
                    message: 'Lab equipment for robotics project is not available during scheduled hours.',
                    status: 'Accepted',
                    submittedDate: this.getPastDate(4),
                    adminResponse: 'Lab access hours have been extended to accommodate all groups.'
                },
                {
                    id: 'FB-005',
                    studentId: '003-CB',
                    studentName: 'Zainab Ahmed',
                    department: 'BSCBS',
                    type: 'Suggestion',
                    message: 'More cybersecurity workshops would be beneficial for our projects.',
                    status: 'Rejected',
                    submittedDate: this.getPastDate(6),
                    adminResponse: 'Budget constraints prevent additional workshops this semester.'
                },
                {
                    id: 'FB-006',
                    studentId: '018-IT',
                    studentName: 'Bilal Khan',
                    department: 'BSIT',
                    type: 'Complaint',
                    message: 'Group allocation process needs to be more transparent.',
                    status: 'Noted',
                    submittedDate: this.getPastDate(1),
                    adminResponse: ''
                }
            ];
            localStorage.setItem('admin_feedback', JSON.stringify(feedback));
        }
    }

    getFeedback() {
        return JSON.parse(localStorage.getItem('admin_feedback')) || [];
    }

    saveFeedback(feedback) {
        localStorage.setItem('admin_feedback', JSON.stringify(feedback));
    }

    updateFeedbackStatus(id, status, adminResponse = '') {
        const feedback = this.getFeedback();
        const index = feedback.findIndex(f => f.id === id);
        if (index !== -1) {
            feedback[index].status = status;
            if (adminResponse) feedback[index].adminResponse = adminResponse;
            this.saveFeedback(feedback);
            return feedback[index];
        }
        return null;
    }

    // ========== INSTRUCTORS ==========
    initializeInstructors() {
        // Instructors are part of users, but we add tracking data
        if (!localStorage.getItem('instructor_stats')) {
            const instructorStats = [
                {
                    instructorId: 'INST-001',
                    name: 'Dr. Ahmed Hassan',
                    email: 'ahmed.hassan@university.edu',
                    department: 'BSIT',
                    groupsHandled: 2,
                    evaluationsCompleted: 3,
                    joinedDate: this.getPastDate(365)
                },
                {
                    instructorId: 'INST-002',
                    name: 'Dr. Sarah Johnson',
                    email: 'sarah.johnson@university.edu',
                    department: 'BSAI',
                    groupsHandled: 2,
                    evaluationsCompleted: 2,
                    joinedDate: this.getPastDate(300)
                },
                {
                    instructorId: 'INST-003',
                    name: 'Prof. Michael Chen',
                    email: 'michael.chen@university.edu',
                    department: 'BSSE',
                    groupsHandled: 2,
                    evaluationsCompleted: 1,
                    joinedDate: this.getPastDate(400)
                },
                {
                    instructorId: 'INST-004',
                    name: 'Dr. Emily Brown',
                    email: 'emily.brown@university.edu',
                    department: 'BSRO',
                    groupsHandled: 1,
                    evaluationsCompleted: 1,
                    joinedDate: this.getPastDate(280)
                },
                {
                    instructorId: 'INST-005',
                    name: 'Dr. James Wilson',
                    email: 'james.wilson@university.edu',
                    department: 'BSCBS',
                    groupsHandled: 1,
                    evaluationsCompleted: 1,
                    joinedDate: this.getPastDate(320)
                },
                {
                    instructorId: 'INST-006',
                    name: 'Dr. Lisa Anderson',
                    email: 'lisa.anderson@university.edu',
                    department: 'BSIT',
                    groupsHandled: 0,
                    evaluationsCompleted: 0,
                    joinedDate: this.getPastDate(30)
                }
            ];
            localStorage.setItem('instructor_stats', JSON.stringify(instructorStats));
        }
    }

    getInstructorStats() {
        return JSON.parse(localStorage.getItem('instructor_stats')) || [];
    }

    saveInstructorStats(stats) {
        localStorage.setItem('instructor_stats', JSON.stringify(stats));
    }

    updateInstructorDepartment(instructorId, newDepartment) {
        const stats = this.getInstructorStats();
        const index = stats.findIndex(s => s.instructorId === instructorId);
        if (index !== -1) {
            stats[index].department = newDepartment;
            this.saveInstructorStats(stats);
            return stats[index];
        }
        return null;
    }

    // ========== UTILITY METHODS ==========
    getFutureDate(days) {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date.toISOString().split('T')[0];
    }

    getPastDate(days) {
        const date = new Date();
        date.setDate(date.getDate() - days);
        return date.toISOString();
    }

    // ========== ANALYTICS ==========
    getAnalytics() {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const students = JSON.parse(localStorage.getItem('students')) || users.filter(u => u.role === 'student');
        const groups = JSON.parse(localStorage.getItem('groups')) || [];
        const instructors = this.getInstructorStats();
        const schedules = this.getSchedules();
        const evaluations = this.getEvaluations();

        const approvedGroups = groups.filter(g => g.status === 'approved');
        const pendingGroups = groups.filter(g => g.status === 'pending');
        const pendingEvals = evaluations.filter(e => e.status === 'Pending');
        const completedEvals = evaluations.filter(e => e.status === 'Approved' || e.status === 'Rejected');

        return {
            totalStudents: students.length,
            totalGroups: groups.length,
            totalInstructors: instructors.length,
            totalSchedules: schedules.length,
            pendingEvaluations: pendingEvals.length,
            completedEvaluations: completedEvals.length,
            approvedGroups: approvedGroups.length,
            pendingGroups: pendingGroups.length
        };
    }

    // ========== SYSTEM PROGRESS ==========
    getSystemProgress() {
        const schedules = this.getSchedules();
        const evaluations = this.getEvaluations();
        const notifications = this.getAdminNotifications();
        const groups = JSON.parse(localStorage.getItem('groups')) || [];

        // Calculate completion metrics
        const maxSchedules = 10;
        const maxEvaluations = 15;
        const maxNotifications = 20;
        const maxGroupsCompleted = 10;

        const scheduleProgress = Math.min((schedules.length / maxSchedules) * 100, 100);
        const evalProgress = Math.min((evaluations.filter(e => e.status !== 'Pending').length / maxEvaluations) * 100, 100);
        const notifProgress = Math.min((notifications.filter(n => n.read).length / maxNotifications) * 100, 100);
        const groupProgress = Math.min((groups.filter(g => g.status === 'completed').length / maxGroupsCompleted) * 100, 100);

        const overallProgress = Math.round((scheduleProgress + evalProgress + notifProgress + groupProgress) / 4);

        return {
            overall: overallProgress,
            schedules: Math.round(scheduleProgress),
            evaluations: Math.round(evalProgress),
            notifications: Math.round(notifProgress),
            groups: Math.round(groupProgress)
        };
    }
}

// Initialize the Admin Data Manager
const adminData = new AdminDataManager();

// Global functions for external access
function getAdminAnalytics() {
    return adminData.getAnalytics();
}

function getSystemProgress() {
    return adminData.getSystemProgress();
}

function getAdminSchedules() {
    return adminData.getSchedules();
}

function getAdminEvaluations() {
    return adminData.getEvaluations();
}

function getAdminNotifications() {
    return adminData.getAdminNotifications();
}

function getAdminFeedback() {
    return adminData.getFeedback();
}

function getInstructorStats() {
    return adminData.getInstructorStats();
}

// Export for use in admin dashboard
window.AdminData = adminData;
