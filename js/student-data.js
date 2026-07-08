/**
 * PBL Management System - Student Data Module
 * Handles all student data, groups, and system state in LocalStorage
 */

const StudentData = {
    // Department configuration
    departments: {
        'BSIT': { code: 'IT', name: 'BS Information Technology', short: 'IT' },
        'BSAI': { code: 'AI', name: 'BS Artificial Intelligence', short: 'AI' },
        'BSSE': { code: 'SE', name: 'BS Software Engineering', short: 'SE' },
        'BSRO': { code: 'RO', name: 'BS Robotics', short: 'RO' },
        'BSCBS': { code: 'CB', name: 'BS Cyber Security', short: 'CB' }
    },

    // Initialize all system data
    initSystem() {
        if (!localStorage.getItem('pblSystemInitialized')) {
            this.createStudents();
            this.createPreApprovedGroups();
            this.createDeadlines();
            this.createNotifications();
            this.createDummySubmissions();
            this.createDummyFeedback();
            localStorage.setItem('pblSystemInitialized', 'true');
        }
    },

    // Generate student names
    generateName() {
        const firstNames = ['Ahmed', 'Fatima', 'Muhammad', 'Aisha', 'Ali', 'Zainab', 'Omar', 'Maryam', 
            'Hassan', 'Sara', 'Usman', 'Nida', 'Bilal', 'Hira', 'Fahad', 'Khadija',
            'Imran', 'Ayesha', 'Tariq', 'Rabia', 'Kamran', 'Sana', 'Nadeem', 'Farah',
            'Rizwan', 'Amna', 'Shahid', 'Noreen', 'Waqar', 'Tahira', 'Javed', 'Samina',
            'Irfan', 'Shazia', 'Naeem', 'Parveen', 'Asif', 'Nazia', 'Majid', 'Rukhsana',
            'Salman', 'Shabnam', 'Zahid', 'Nasreen', 'Faisal', 'Yasmin', 'Arif', 'Zubaida',
            'Naveed', 'Rashida'];
        const lastNames = ['Khan', 'Ahmed', 'Ali', 'Hussain', 'Malik', 'Rehman', 'Abbas', 'Sheikh',
            'Qureshi', 'Siddiqui', 'Butt', 'Mirza', 'Baig', 'Ansari', 'Jafri', 'Rizvi',
            'Naqvi', 'Javed', 'Iqbal', 'Tariq', 'Yousaf', 'Masood', 'Aslam', 'Rafiq',
            'Saleem', 'Hameed', 'Mumtaz', 'Zafar', 'Durrani', 'Khawaja', 'Ghafoor', 'Chaudhry'];
        
        return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
    },

    // Create all students
    createStudents() {
        const students = {};
        const defaultPassword = '123456';

        Object.keys(this.departments).forEach(deptCode => {
            const dept = this.departments[deptCode];
            
            for (let i = 1; i <= 20; i++) {
                const studentNum = i.toString().padStart(3, '0');
                const studentId = `${studentNum}-${dept.short}`;
                
                students[studentId] = {
                    id: studentId,
                    name: this.generateName(),
                    email: `student${studentNum}@${dept.short.toLowerCase()}.edu`,
                    department: deptCode,
                    departmentShort: dept.short,
                    password: defaultPassword,
                    role: 'student',
                    groupId: null,
                    status: 'available', // available, pending, grouped
                    cgpa: (Math.random() * 1.5 + 2.5).toFixed(2), // Random CGPA between 2.5-4.0
                    createdAt: new Date().toISOString()
                };
            }
        });

        localStorage.setItem('pblStudents', JSON.stringify(students));
        return students;
    },

    // Create pre-approved groups (2 per department)
    createPreApprovedGroups() {
        const groups = {};
        const submissions = {};
        const results = {};
        let groupCounter = 1;

        Object.keys(this.departments).forEach(deptCode => {
            const dept = this.departments[deptCode];
            
            // Create 2 pre-approved groups per department
            for (let g = 0; g < 2; g++) {
                const groupId = `GRP-${dept.short}-${String(g + 1).padStart(3, '0')}`;
                const baseNum = g * 3 + 1;
                
                const member1Id = `${String(baseNum).padStart(3, '0')}-${dept.short}`;
                const member2Id = `${String(baseNum + 1).padStart(3, '0')}-${dept.short}`;
                const member3Id = `${String(baseNum + 2).padStart(3, '0')}-${dept.short}`;

                const members = [member1Id, member2Id, member3Id];

                groups[groupId] = {
                    id: groupId,
                    name: `Project Group ${g + 1}`,
                    department: deptCode,
                    members: members,
                    status: 'approved',
                    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // Created 30 days ago
                    approvedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
                    approvedBy: 'instructor_1',
                    projectTitle: `${dept.name} Project ${g + 1}`,
                    projectDescription: `Innovative project for ${dept.name}`,
                    progress: 100,
                    currentStage: 'completed'
                };

                // Update student records
                members.forEach(memberId => {
                    const students = JSON.parse(localStorage.getItem('pblStudents') || '{}');
                    if (students[memberId]) {
                        students[memberId].groupId = groupId;
                        students[memberId].status = 'grouped';
                        localStorage.setItem('pblStudents', JSON.stringify(students));
                    }
                });

                // Create dummy submissions for this group
                submissions[groupId] = {
                    proposal: {
                        status: 'submitted',
                        submittedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
                        submittedBy: member1Id,
                        fileName: 'proposal.pdf',
                        remarks: 'Well structured proposal',
                        marks: null
                    },
                    midEvaluation: {
                        status: 'reviewed',
                        submittedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
                        submittedBy: member2Id,
                        fileName: 'mid_report.pdf',
                        remarks: 'Good progress shown',
                        marks: 85
                    },
                    final: {
                        status: 'submitted',
                        submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                        submittedBy: member3Id,
                        fileName: 'final_report.pdf',
                        remarks: 'Excellent work',
                        marks: 88
                    }
                };

                // Create results
                results[groupId] = {
                    totalMarks: 88,
                    grade: 'A',
                    remarks: 'Outstanding project execution and presentation. Team demonstrated excellent collaboration.',
                    instructorName: 'Dr. Sarah Johnson',
                    evaluatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                    breakdown: {
                        proposal: 18,
                        midEvaluation: 25,
                        final: 30,
                        presentation: 15
                    }
                };
            }
        });

        localStorage.setItem('pblGroups', JSON.stringify(groups));
        localStorage.setItem('pblSubmissions', JSON.stringify(submissions));
        localStorage.setItem('pblResults', JSON.stringify(results));
    },

    // Create system deadlines
    createDeadlines() {
        const now = new Date();
        const deadlines = {
            proposal: {
                title: 'Project Proposal Submission',
                deadline: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000).toISOString(),
                description: 'Submit your project proposal document',
                warningDays: 3,
                type: 'critical'
            },
            midEvaluation: {
                title: 'Mid Evaluation Report',
                deadline: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000).toISOString(),
                description: 'Submit mid-term progress report',
                warningDays: 5,
                type: 'important'
            },
            finalSubmission: {
                title: 'Final Project Submission',
                deadline: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString(),
                description: 'Submit final project report and deliverables',
                warningDays: 7,
                type: 'critical'
            }
        };

        localStorage.setItem('pblDeadlines', JSON.stringify(deadlines));
    },

    // Create dummy notifications
    createNotifications() {
        const notifications = {
            admin: [
                { id: 1, title: 'System Maintenance', message: 'Scheduled maintenance on Sunday 2-4 AM', type: 'system', date: new Date().toISOString(), read: false },
                { id: 2, title: 'New Semester Started', message: 'Welcome to Spring 2026 semester', type: 'info', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), read: false },
                { id: 3, title: 'Group Formation Deadline', message: 'All groups must be formed by end of week', type: 'warning', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), read: false }
            ],
            instructor: [
                { id: 1, title: 'New Groups Pending', message: '5 groups awaiting approval in BSIT', type: 'action', date: new Date().toISOString(), read: false },
                { id: 2, title: 'Evaluation Schedule', message: 'Mid evaluations start next Monday', type: 'info', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), read: false },
                { id: 3, title: 'Report Deadline', message: 'Submit evaluation reports by Friday', type: 'warning', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), read: false }
            ]
        };

        localStorage.setItem('pblAdminNotifications', JSON.stringify(notifications.admin));
        localStorage.setItem('pblInstructorNotifications', JSON.stringify(notifications.instructor));
    },

    // Create dummy submissions for the system
    createDummySubmissions() {
        // Already handled in createPreApprovedGroups
    },

    // Create dummy feedback entries
    createDummyFeedback() {
        const feedback = [
            {
                id: 1,
                type: 'complaint',
                subject: 'Lab Equipment Issue',
                message: 'The computers in Lab 3 are too slow for running AI models. Need upgrade.',
                submittedBy: '001-IT',
                submittedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'resolved',
                response: 'New GPUs will be installed next week.',
                department: 'BSIT'
            },
            {
                id: 2,
                type: 'suggestion',
                subject: 'Extend Deadline',
                message: 'Requesting 1 week extension for proposal due to mid-term exams.',
                submittedBy: '005-AI',
                submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'pending',
                response: null,
                department: 'BSAI'
            },
            {
                id: 3,
                type: 'suggestion',
                subject: 'Workshop Request',
                message: 'Can we have a workshop on Git and version control?',
                submittedBy: '010-SE',
                submittedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'resolved',
                response: 'Workshop scheduled for next Wednesday.',
                department: 'BSSE'
            },
            {
                id: 4,
                type: 'complaint',
                subject: 'Projector Not Working',
                message: 'Room 201 projector needs repair.',
                submittedBy: '008-RO',
                submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'in-progress',
                response: null,
                department: 'BSRO'
            },
            {
                id: 5,
                type: 'suggestion',
                subject: 'Library Hours',
                message: 'Please extend library hours during finals week.',
                submittedBy: '015-CB',
                submittedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'resolved',
                response: 'Library will be open 24/7 during finals.',
                department: 'BSCBS'
            }
        ];

        localStorage.setItem('pblFeedback', JSON.stringify(feedback));
    },

    // Data getters
    getStudents() {
        return JSON.parse(localStorage.getItem('pblStudents') || '{}');
    },

    getStudent(studentId) {
        const students = this.getStudents();
        return students[studentId] || null;
    },

    getGroups() {
        return JSON.parse(localStorage.getItem('pblGroups') || '{}');
    },

    getGroup(groupId) {
        const groups = this.getGroups();
        return groups[groupId] || null;
    },

    getStudentsByDepartment(deptCode) {
        const students = this.getStudents();
        return Object.values(students).filter(s => s.department === deptCode);
    },

    getAvailableStudentsByDepartment(deptCode) {
        return this.getStudentsByDepartment(deptCode).filter(s => s.status === 'available');
    },

    // Group operations
    createGroup(groupData) {
        const groups = this.getGroups();
        const students = this.getStudents();
        
        // Generate group ID
        const deptShort = this.departments[groupData.department].short;
        const existingDeptGroups = Object.values(groups).filter(g => g.department === groupData.department);
        const groupNum = String(existingDeptGroups.length + 1).padStart(3, '0');
        const groupId = `GRP-${deptShort}-${groupNum}`;

        // Create group
        groups[groupId] = {
            id: groupId,
            name: groupData.name || `Project Group ${existingDeptGroups.length + 1}`,
            department: groupData.department,
            members: groupData.members,
            status: 'pending',
            createdAt: new Date().toISOString(),
            approvedAt: null,
            approvedBy: null,
            projectTitle: groupData.projectTitle || '',
            projectDescription: groupData.projectDescription || '',
            progress: 25,
            currentStage: 'group_created'
        };

        // Update student statuses
        groupData.members.forEach(memberId => {
            if (students[memberId]) {
                students[memberId].groupId = groupId;
                students[memberId].status = 'pending';
            }
        });

        // Initialize submissions for this group
        const submissions = JSON.parse(localStorage.getItem('pblSubmissions') || '{}');
        submissions[groupId] = {
            proposal: { status: 'pending', submittedAt: null, submittedBy: null, fileName: null, remarks: null, marks: null },
            midEvaluation: { status: 'pending', submittedAt: null, submittedBy: null, fileName: null, remarks: null, marks: null },
            final: { status: 'pending', submittedAt: null, submittedBy: null, fileName: null, remarks: null, marks: null }
        };

        // Save all
        localStorage.setItem('pblGroups', JSON.stringify(groups));
        localStorage.setItem('pblStudents', JSON.stringify(students));
        localStorage.setItem('pblSubmissions', JSON.stringify(submissions));

        return groupId;
    },

    approveGroup(groupId, instructorId) {
        const groups = this.getGroups();
        const students = this.getStudents();

        if (groups[groupId]) {
            groups[groupId].status = 'approved';
            groups[groupId].approvedAt = new Date().toISOString();
            groups[groupId].approvedBy = instructorId;

            // Update student statuses
            groups[groupId].members.forEach(memberId => {
                if (students[memberId]) {
                    students[memberId].status = 'grouped';
                }
            });

            localStorage.setItem('pblGroups', JSON.stringify(groups));
            localStorage.setItem('pblStudents', JSON.stringify(students));
            return true;
        }
        return false;
    },

    // Submission operations
    submitDocument(groupId, stage, data) {
        const submissions = JSON.parse(localStorage.getItem('pblSubmissions') || '{}');
        
        if (submissions[groupId] && submissions[groupId][stage]) {
            submissions[groupId][stage] = {
                ...submissions[groupId][stage],
                status: 'submitted',
                submittedAt: new Date().toISOString(),
                submittedBy: data.submittedBy,
                fileName: data.fileName
            };

            // Update group progress
            const groups = this.getGroups();
            if (groups[groupId]) {
                const progressMap = { proposal: 50, midEvaluation: 75, final: 100 };
                groups[groupId].progress = progressMap[stage] || groups[groupId].progress;
                groups[groupId].currentStage = stage;
            }

            localStorage.setItem('pblSubmissions', JSON.stringify(submissions));
            localStorage.setItem('pblGroups', JSON.stringify(groups));
            return true;
        }
        return false;
    },

    getSubmissions(groupId) {
        const submissions = JSON.parse(localStorage.getItem('pblSubmissions') || '{}');
        return submissions[groupId] || null;
    },

    // Results
    getResults(groupId) {
        const results = JSON.parse(localStorage.getItem('pblResults') || '{}');
        return results[groupId] || null;
    },

    // Notifications
    getNotifications(type = 'student') {
        const key = type === 'admin' ? 'pblAdminNotifications' : 
                    type === 'instructor' ? 'pblInstructorNotifications' : 
                    'pblStudentNotifications';
        return JSON.parse(localStorage.getItem(key) || '[]');
    },

    addNotification(type, notification) {
        const key = type === 'admin' ? 'pblAdminNotifications' : 
                    type === 'instructor' ? 'pblInstructorNotifications' : 
                    'pblStudentNotifications';
        const notifications = this.getNotifications(type);
        notification.id = Date.now();
        notification.date = new Date().toISOString();
        notification.read = false;
        notifications.unshift(notification);
        localStorage.setItem(key, JSON.stringify(notifications));
    },

    // Feedback
    submitFeedback(feedback) {
        const allFeedback = JSON.parse(localStorage.getItem('pblFeedback') || '[]');
        feedback.id = Date.now();
        feedback.submittedAt = new Date().toISOString();
        feedback.status = 'pending';
        feedback.response = null;
        allFeedback.unshift(feedback);
        localStorage.setItem('pblFeedback', JSON.stringify(allFeedback));
        return true;
    },

    getFeedbackByDepartment(deptCode) {
        const allFeedback = JSON.parse(localStorage.getItem('pblFeedback') || '[]');
        return allFeedback.filter(f => f.department === deptCode);
    },

    // Deadlines
    getDeadlines() {
        return JSON.parse(localStorage.getItem('pblDeadlines') || '{}');
    },

    // Calculate time remaining
    getTimeRemaining(deadline) {
        const total = Date.parse(deadline) - Date.parse(new Date());
        const seconds = Math.floor((total / 1000) % 60);
        const minutes = Math.floor((total / 1000 / 60) % 60);
        const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
        const days = Math.floor(total / (1000 * 60 * 60 * 24));

        return { total, days, hours, minutes, seconds };
    },

    // Login authentication
    authenticate(studentId, password) {
        const student = this.getStudent(studentId);
        if (student && student.password === password) {
            // Set session
            const session = {
                studentId: student.id,
                name: student.name,
                department: student.department,
                departmentShort: student.departmentShort,
                groupId: student.groupId,
                loginTime: new Date().toISOString()
            };
            localStorage.setItem('pblStudentSession', JSON.stringify(session));
            return { success: true, student };
        }
        return { success: false, message: 'Invalid student ID or password' };
    },

    logout() {
        localStorage.removeItem('pblStudentSession');
    },

    getSession() {
        return JSON.parse(localStorage.getItem('pblStudentSession') || 'null');
    },

    checkSession() {
        const session = this.getSession();
        if (!session) {
            window.location.href = 'student-login.html';
            return null;
        }
        return session;
    },

    // Initialize on load
    init() {
        this.initSystem();
    }
};

// Auto-initialize when script loads
StudentData.init();
