/**
 * PBL Management System - Unified Data Manager
 * Central LocalStorage manager for Admin, Instructor, and Student dashboards
 * Ensures real-time data synchronization across all roles
 */

class DataManager {
    constructor() {
        this.keys = {
            USERS: 'users',
            STUDENTS: 'students',
            INSTRUCTORS: 'instructors',
            GROUPS: 'groups',
            GROUP_REQUESTS: 'groupRequests',
            PROPOSALS: 'proposals',
            EVALUATIONS: 'evaluations',
            SCHEDULES: 'schedules',
            NOTIFICATIONS: 'notifications',
            INSTRUCTOR_NOTIFICATIONS: 'instructor_notifications',
            FEEDBACK: 'feedback',
            DEPARTMENT_INSTRUCTORS: 'department_instructors',
            CURRENT_USER: 'loggedInUser'
        };
        this.initData();
    }

    // ==================== INITIALIZATION ====================
    initData() {
        // Initialize all data stores if they don't exist
        Object.values(this.keys).forEach(key => {
            if (!localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify([]));
            }
        });

        // Ensure department_instructors is an object, not array
        if (!localStorage.getItem(this.keys.DEPARTMENT_INSTRUCTORS)) {
            localStorage.setItem(this.keys.DEPARTMENT_INSTRUCTORS, JSON.stringify({}));
        }
    }

    // ==================== CORE CRUD OPERATIONS ====================
    getAll(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    }

    getById(key, id) {
        const items = this.getAll(key);
        return items.find(item => item.id === id);
    }

    save(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
        this.notifyUpdate(key);
    }

    add(key, item) {
        const items = this.getAll(key);
        // Ensure item has ID
        if (!item.id) {
            item.id = this.generateId(key);
        }
        // Add timestamps
        item.createdAt = item.createdAt || new Date().toISOString();
        item.updatedAt = new Date().toISOString();
        items.push(item);
        this.save(key, items);
        return item;
    }

    update(key, id, updates) {
        const items = this.getAll(key);
        const index = items.findIndex(item => item.id === id);
        if (index !== -1) {
            items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() };
            this.save(key, items);
            return items[index];
        }
        return null;
    }

    delete(key, id) {
        const items = this.getAll(key);
        const filtered = items.filter(item => item.id !== id);
        this.save(key, filtered);
    }

    // ==================== USERS ====================
    getUsers() {
        return this.getAll(this.keys.USERS);
    }

    getUserById(id) {
        return this.getById(this.keys.USERS, id);
    }

    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(u => u.email === email);
    }

    addUser(user) {
        return this.add(this.keys.USERS, user);
    }

    // ==================== STUDENTS ====================
    getStudents() {
        return this.getAll(this.keys.STUDENTS);
    }

    getStudentById(id) {
        return this.getById(this.keys.STUDENTS, id);
    }

    getStudentsByDepartment(department) {
        return this.getStudents().filter(s => s.department === department);
    }

    addStudent(student) {
        return this.add(this.keys.STUDENTS, student);
    }

    // ==================== INSTRUCTORS ====================
    getInstructors() {
        return this.getAll(this.keys.INSTRUCTORS);
    }

    getInstructorById(id) {
        return this.getById(this.keys.INSTRUCTORS, id);
    }

    getInstructorByDepartment(department) {
        const mapping = this.getDepartmentInstructors();
        return mapping[department] || null;
    }

    addInstructor(instructor) {
        return this.add(this.keys.INSTRUCTORS, instructor);
    }

    // ==================== DEPARTMENT INSTRUCTORS MAPPING ====================
    getDepartmentInstructors() {
        const data = localStorage.getItem(this.keys.DEPARTMENT_INSTRUCTORS);
        return data ? JSON.parse(data) : {};
    }

    assignInstructorToDepartment(department, instructor) {
        const mapping = this.getDepartmentInstructors();
        mapping[department] = instructor;
        localStorage.setItem(this.keys.DEPARTMENT_INSTRUCTORS, JSON.stringify(mapping));
    }

    // ==================== GROUPS ====================
    getGroups() {
        return this.getAll(this.keys.GROUPS);
    }

    getGroupById(id) {
        return this.getById(this.keys.GROUPS, id);
    }

    getGroupsByDepartment(department) {
        return this.getGroups().filter(g => g.department === department);
    }

    getGroupsByInstructor(instructorId) {
        return this.getGroups().filter(g => g.instructorId === instructorId);
    }

    getGroupsByStudent(studentId) {
        return this.getGroups().filter(g => 
            g.members && g.members.some(m => m.id === studentId || m === studentId)
        );
    }

    addGroup(group) {
        return this.add(this.keys.GROUPS, group);
    }

    updateGroup(id, updates) {
        return this.update(this.keys.GROUPS, id, updates);
    }

    // ==================== GROUP REQUESTS ====================
    getGroupRequests() {
        return this.getAll(this.keys.GROUP_REQUESTS);
    }

    getGroupRequestById(id) {
        return this.getById(this.keys.GROUP_REQUESTS, id);
    }

    getGroupRequestsByDepartment(department) {
        return this.getGroupRequests().filter(r => r.department === department);
    }

    getGroupRequestsByStudent(studentId) {
        return this.getGroupRequests().filter(r => 
            r.studentIds && r.studentIds.includes(studentId)
        );
    }

    addGroupRequest(request) {
        request.status = request.status || 'pending';
        return this.add(this.keys.GROUP_REQUESTS, request);
    }

    updateGroupRequest(id, updates) {
        return this.update(this.keys.GROUP_REQUESTS, id, updates);
    }

    // Process group request (Accept/Reject)
    processGroupRequest(requestId, action, instructorId, remarks = '') {
        const request = this.getGroupRequestById(requestId);
        if (!request) return null;

        const instructor = this.getInstructorById(instructorId);
        
        if (action === 'accept') {
            // Update request
            this.updateGroupRequest(requestId, {
                status: 'accepted',
                instructorId: instructorId,
                instructorName: instructor ? instructor.name : 'Unknown',
                acceptedAt: new Date().toISOString(),
                remarks: remarks
            });

            // Create actual group
            const group = this.addGroup({
                name: request.groupName || `Group ${requestId}`,
                department: request.department,
                members: request.studentIds.map(id => {
                    const student = this.getStudentById(id);
                    return student || { id, name: id };
                }),
                studentIds: request.studentIds,
                instructorId: instructorId,
                instructorName: instructor ? instructor.name : 'Unknown',
                status: 'active',
                requestId: requestId
            });

            // Notify students
            request.studentIds.forEach(studentId => {
                this.createNotification({
                    title: 'Group Request Accepted',
                    message: `Your group request has been accepted by ${instructor ? instructor.name : 'Instructor'}`,
                    type: 'success',
                    senderRole: 'instructor',
                    sentBy: instructor ? instructor.name : 'Instructor',
                    target: 'student',
                    targetId: studentId,
                    audience: 'individual'
                });
            });

            return group;
        } else {
            // Reject
            this.updateGroupRequest(requestId, {
                status: 'rejected',
                instructorId: instructorId,
                instructorName: instructor ? instructor.name : 'Unknown',
                rejectedAt: new Date().toISOString(),
                remarks: remarks
            });

            // Notify students
            request.studentIds.forEach(studentId => {
                this.createNotification({
                    title: 'Group Request Rejected',
                    message: `Your group request has been rejected. Reason: ${remarks}`,
                    type: 'urgent',
                    senderRole: 'instructor',
                    sentBy: instructor ? instructor.name : 'Instructor',
                    target: 'student',
                    targetId: studentId,
                    audience: 'individual'
                });
            });

            return request;
        }
    }

    // ==================== PROPOSALS ====================
    getProposals() {
        return this.getAll(this.keys.PROPOSALS);
    }

    getProposalById(id) {
        return this.getById(this.keys.PROPOSALS, id);
    }

    getProposalsByGroup(groupId) {
        return this.getProposals().filter(p => p.groupId === groupId);
    }

    getProposalsByDepartment(department) {
        return this.getProposals().filter(p => p.department === department);
    }

    addProposal(proposal) {
        proposal.status = proposal.status || 'submitted';
        return this.add(this.keys.PROPOSALS, proposal);
    }

    updateProposal(id, updates) {
        return this.update(this.keys.PROPOSALS, id, updates);
    }

    addProposalRemarks(proposalId, remarks, instructorId) {
        const instructor = this.getInstructorById(instructorId);
        return this.updateProposal(proposalId, {
            remarks: remarks,
            remarksBy: instructor ? instructor.name : 'Instructor',
            remarksAt: new Date().toISOString(),
            status: 'reviewed'
        });
    }

    // ==================== EVALUATIONS ====================
    getEvaluations() {
        return this.getAll(this.keys.EVALUATIONS);
    }

    getEvaluationById(id) {
        return this.getById(this.keys.EVALUATIONS, id);
    }

    getEvaluationsByGroup(groupId) {
        return this.getEvaluations().filter(e => e.groupId === groupId);
    }

    getEvaluationsByDepartment(department) {
        return this.getEvaluations().filter(e => e.department === department);
    }

    addEvaluation(evaluation) {
        return this.add(this.keys.EVALUATIONS, evaluation);
    }

    updateEvaluation(id, updates) {
        return this.update(this.keys.EVALUATIONS, id, updates);
    }

    // Submit mid evaluation
    submitMidEvaluation(groupId, marks, instructorId) {
        const group = this.getGroupById(groupId);
        const instructor = this.getInstructorById(instructorId);
        
        const evaluation = this.addEvaluation({
            type: 'mid',
            groupId: groupId,
            groupName: group ? group.name : 'Unknown',
            department: group ? group.department : 'Unknown',
            designMarks: marks.design || 0,
            functionalityMarks: marks.functionality || 0,
            documentationMarks: marks.documentation || 0,
            presentationMarks: marks.presentation || 0,
            totalMarks: (marks.design || 0) + (marks.functionality || 0) + (marks.documentation || 0) + (marks.presentation || 0),
            remarks: marks.remarks || '',
            instructorId: instructorId,
            instructorName: instructor ? instructor.name : 'Unknown',
            status: 'completed'
        });

        // Notify group members
        if (group && group.studentIds) {
            group.studentIds.forEach(studentId => {
                this.createNotification({
                    title: 'Mid Evaluation Completed',
                    message: `Your group has received mid evaluation marks: ${evaluation.totalMarks}/100`,
                    type: 'important',
                    senderRole: 'instructor',
                    sentBy: instructor ? instructor.name : 'Instructor',
                    target: 'student',
                    targetId: studentId,
                    audience: 'individual'
                });
            });
        }

        return evaluation;
    }

    // Submit final evaluation
    submitFinalEvaluation(groupId, marks, grade, instructorId) {
        const group = this.getGroupById(groupId);
        const instructor = this.getInstructorById(instructorId);
        
        const evaluation = this.addEvaluation({
            type: 'final',
            groupId: groupId,
            groupName: group ? group.name : 'Unknown',
            department: group ? group.department : 'Unknown',
            finalMarks: marks,
            grade: grade,
            instructorId: instructorId,
            instructorName: instructor ? instructor.name : 'Unknown',
            status: 'completed'
        });

        // Notify group members
        if (group && group.studentIds) {
            group.studentIds.forEach(studentId => {
                this.createNotification({
                    title: 'Final Evaluation Completed',
                    message: `Your final grade: ${grade} (${marks}/100)`,
                    type: 'important',
                    senderRole: 'instructor',
                    sentBy: instructor ? instructor.name : 'Instructor',
                    target: 'student',
                    targetId: studentId,
                    audience: 'individual'
                });
            });
        }

        return evaluation;
    }

    // ==================== SCHEDULES ====================
    getSchedules() {
        return this.getAll(this.keys.SCHEDULES);
    }

    getScheduleById(id) {
        return this.getById(this.keys.SCHEDULES, id);
    }

    getSchedulesByDepartment(department) {
        return this.getSchedules().filter(s => s.department === department || s.department === 'all');
    }

    getSchedulesByTarget(target) {
        return this.getSchedules().filter(s => s.target === target || s.target === 'both');
    }

    addSchedule(schedule) {
        return this.add(this.keys.SCHEDULES, schedule);
    }

    updateSchedule(id, updates) {
        return this.update(this.keys.SCHEDULES, id, updates);
    }

    // ==================== NOTIFICATIONS ====================
    getNotifications() {
        return this.getAll(this.keys.NOTIFICATIONS);
    }

    getNotificationsByTarget(target, targetId = null) {
        return this.getNotifications().filter(n => {
            if (n.target === 'all') return true;
            if (n.target === target) return true;
            if (targetId && n.targetId === targetId) return true;
            return false;
        });
    }

    getNotificationsForStudent(studentId, department) {
        return this.getNotifications().filter(n => {
            // Direct target
            if (n.targetId === studentId) return true;
            // Department target
            if (n.target === 'students' && n.department === department) return true;
            // Group target (check if student is in group)
            if (n.target === 'group' && n.groupId) {
                const group = this.getGroupById(n.groupId);
                if (group && group.studentIds && group.studentIds.includes(studentId)) return true;
            }
            // All students
            if (n.target === 'students' || n.audience === 'all') return true;
            return false;
        });
    }

    getNotificationsForInstructor(instructorId, department) {
        // Get from instructor_notifications key
        const instructorNotifs = this.getAll(this.keys.INSTRUCTOR_NOTIFICATIONS);
        
        // Also filter general notifications
        const generalNotifs = this.getNotifications().filter(n => {
            if (n.target === 'instructors') return true;
            if (n.department === department) return true;
            return false;
        });

        return [...instructorNotifs, ...generalNotifs];
    }

    createNotification(notification) {
        notification.read = notification.read || false;
        notification.timestamp = notification.timestamp || new Date().toISOString();
        
        // Determine which key to use
        if (notification.target === 'instructors') {
            // Save to instructor_notifications
            const notifs = this.getAll(this.keys.INSTRUCTOR_NOTIFICATIONS);
            notifs.push(notification);
            this.save(this.keys.INSTRUCTOR_NOTIFICATIONS, notifs);
        } else {
            // Save to general notifications
            return this.add(this.keys.NOTIFICATIONS, notification);
        }
        return notification;
    }

    markNotificationRead(notificationId) {
        const notifs = this.getNotifications();
        const notif = notifs.find(n => n.id === notificationId);
        if (notif) {
            notif.read = true;
            this.save(this.keys.NOTIFICATIONS, notifs);
        }
    }

    // ==================== FEEDBACK ====================
    getFeedback() {
        return this.getAll(this.keys.FEEDBACK);
    }

    getFeedbackById(id) {
        return this.getById(this.keys.FEEDBACK, id);
    }

    getFeedbackByStudent(studentId) {
        return this.getFeedback().filter(f => f.studentId === studentId);
    }

    getFeedbackByDepartment(department) {
        return this.getFeedback().filter(f => f.department === department);
    }

    addFeedback(feedback) {
        feedback.status = feedback.status || 'submitted';
        return this.add(this.keys.FEEDBACK, feedback);
    }

    updateFeedback(id, updates) {
        return this.update(this.keys.FEEDBACK, id, updates);
    }

    updateFeedbackStatus(id, status, adminRemarks = '') {
        return this.updateFeedback(id, {
            status: status,
            adminRemarks: adminRemarks,
            processedAt: new Date().toISOString()
        });
    }

    // ==================== UTILITIES ====================
    generateId(prefix = 'ID') {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    clearAll() {
        Object.values(this.keys).forEach(key => {
            localStorage.removeItem(key);
        });
        this.initData();
    }

    // Real-time update notification
    notifyUpdate(key) {
        // Dispatch custom event for real-time updates
        const event = new CustomEvent('dataUpdated', { detail: { key } });
        window.dispatchEvent(event);
    }

    subscribeToUpdates(callback) {
        window.addEventListener('dataUpdated', callback);
    }

    // ==================== STATISTICS ====================
    getDashboardStats(department = null) {
        const stats = {
            totalStudents: this.getStudents().length,
            totalInstructors: this.getInstructors().length,
            totalGroups: this.getGroups().length,
            totalProposals: this.getProposals().length,
            totalEvaluations: this.getEvaluations().length,
            pendingRequests: this.getGroupRequests().filter(r => r.status === 'pending').length,
            totalSchedules: this.getSchedules().length,
            totalFeedback: this.getFeedback().length
        };

        if (department) {
            stats.studentsInDept = this.getStudentsByDepartment(department).length;
            stats.groupsInDept = this.getGroupsByDepartment(department).length;
            stats.proposalsInDept = this.getProposalsByDepartment(department).length;
            stats.pendingInDept = this.getGroupRequestsByDepartment(department).filter(r => r.status === 'pending').length;
        }

        return stats;
    }
}

// Create global instance
const dataManager = new DataManager();

// Make available globally
window.DataManager = DataManager;
window.dataManager = dataManager;
