// Student Panel Data Layer - PBL Management System
// Generates 100 students across 5 departments with proper ID format

const DEPARTMENTS = {
    'BSIT': { code: 'IT', name: 'Bachelor of Science in Information Technology' },
    'BSAI': { code: 'AI', name: 'Bachelor of Science in Artificial Intelligence' },
    'BSSE': { code: 'SE', name: 'Bachelor of Science in Software Engineering' },
    'BSRO': { code: 'RO', name: 'Bachelor of Science in Robotics' },
    'BSCBS': { code: 'CB', name: 'Bachelor of Science in Cyber Security' }
};

const FIRST_NAMES = [
    'Ahmed', 'Mohammad', 'Ali', 'Omar', 'Hassan', 'Khalid', 'Yusuf', 'Ibrahim', 'Zaid', 'Faisal',
    'Sara', 'Aisha', 'Fatima', 'Maryam', 'Noor', 'Hana', 'Leila', 'Zahra', 'Yasmin', 'Nadia',
    'Omar', 'Karim', 'Tariq', 'Rashid', 'Samir', 'Hussein', 'Amir', 'Bilal', 'Hamza', 'Mustafa',
    'Layla', 'Samira', 'Rania', 'Dalia', 'Mona', 'Salma', 'Amina', 'Noura', 'Farah', 'Rasha',
    'Nabil', 'Waleed', 'Adel', 'Saad', 'Kareem', 'Hadi', 'Jamal', 'Naseem', 'Zaki', 'Tamer'
];

const LAST_NAMES = [
    'Khan', 'Ahmad', 'Hassan', 'Ali', 'Mohammad', 'Rahman', 'Javed', 'Iqbal', 'Malik', 'Qureshi',
    'Sheikh', 'Ansari', 'Farooqi', 'Siddiqui', 'Mirza', 'Baig', 'Khan', 'Sharif', 'Bhat', 'Dar',
    'Lone', 'Wani', 'Rather', 'Naik', 'Mir', 'Bhat', 'Shah', 'Koul', 'Zargar', 'Teli',
    'Parray', 'Ganaie', 'Baba', 'Malla', 'Kaw', 'Rashid', 'Hussain', 'Shafi', 'Bhat', 'Reshi'
];

class StudentPanelData {
    constructor() {
        this.currentVersion = 'student_panel_v2.0';
        this.init();
    }

    init() {
        // Check if data needs to be reset
        const storedVersion = localStorage.getItem('student_panel_version');
        if (storedVersion !== this.currentVersion) {
            this.resetAllData();
            localStorage.setItem('student_panel_version', this.currentVersion);
        }

        // Initialize all data
        this.initializeStudents();
        this.initializeGroups();
        this.initializeSubmissions();
        this.initializeNotifications();
        this.initializeFeedback();
        this.initializeDeadlines();
    }

    resetAllData() {
        const keysToPreserve = ['app_data_version'];
        const allKeys = Object.keys(localStorage);
        allKeys.forEach(key => {
            if (!keysToPreserve.includes(key)) {
                localStorage.removeItem(key);
            }
        });
    }

    generateStudentName() {
        const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
        const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
        return `${firstName} ${lastName}`;
    }

    generateEmail(name, studentId) {
        const cleanName = name.toLowerCase().replace(/\s+/g, '.');
        const cleanId = studentId.toLowerCase().replace('-', '');
        return `${cleanName}.${cleanId}@pbl.edu.pk`;
    }

    initializeStudents() {
        if (localStorage.getItem('students')) return;

        const students = [];
        let globalId = 1;

        Object.entries(DEPARTMENTS).forEach(([deptName, deptInfo]) => {
            for (let i = 1; i <= 20; i++) {
                const studentNum = i.toString().padStart(3, '0');
                const studentId = `${studentNum}-${deptInfo.code}`;
                const name = this.generateStudentName();
                const email = this.generateEmail(name, studentId);
                
                students.push({
                    id: globalId++,
                    studentId: studentId,
                    name: name,
                    email: email,
                    department: deptName,
                    password: '123456',
                    role: 'student',
                    groupId: null,
                    cgpa: (2.5 + Math.random() * 1.8).toFixed(2),
                    status: 'Available',
                    createdAt: new Date().toISOString()
                });
            }
        });

        localStorage.setItem('students', JSON.stringify(students));
        console.log(`Generated ${students.length} students across ${Object.keys(DEPARTMENTS).length} departments`);
    }

    initializeGroups() {
        if (localStorage.getItem('groups')) return;

        const students = JSON.parse(localStorage.getItem('students') || '[]');
        const groups = [];
        let groupCounter = 1;

        // Create 2 pre-approved groups per department
        Object.keys(DEPARTMENTS).forEach(deptName => {
            const deptStudents = students.filter(s => s.department === deptName && !s.groupId);
            
            // Create Group 1 for this department
            if (deptStudents.length >= 3) {
                const group1Members = deptStudents.slice(0, 3);
                const group1Id = `GRP-${deptName}-001`;
                groups.push({
                    id: group1Id,
                    name: `${deptName} Project Team Alpha`,
                    members: group1Members.map(m => ({
                        studentId: m.studentId,
                        name: m.name,
                        email: m.email,
                        cgpa: m.cgpa
                    })),
                    department: deptName,
                    status: 'approved',
                    requestStatus: 'Accepted',
                    instructor: 'Dr. Ahmad Hassan',
                    leaderId: group1Members[0].studentId,
                    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
                    approvedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
                });

                // Update students with group assignment
                group1Members.forEach(m => {
                    const student = students.find(s => s.studentId === m.studentId);
                    if (student) {
                        student.groupId = group1Id;
                        student.status = 'Already in Group';
                    }
                });
            }

            // Create Group 2 for this department
            if (deptStudents.length >= 6) {
                const group2Members = deptStudents.slice(3, 6);
                const group2Id = `GRP-${deptName}-002`;
                groups.push({
                    id: group2Id,
                    name: `${deptName} Project Team Beta`,
                    members: group2Members.map(m => ({
                        studentId: m.studentId,
                        name: m.name,
                        email: m.email,
                        cgpa: m.cgpa
                    })),
                    department: deptName,
                    status: 'approved',
                    requestStatus: 'Accepted',
                    instructor: 'Dr. Fatima Ali',
                    leaderId: group2Members[0].studentId,
                    createdAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString(),
                    approvedAt: new Date(Date.now() - 23 * 24 * 60 * 60 * 1000).toISOString()
                });

                // Update students with group assignment
                group2Members.forEach(m => {
                    const student = students.find(s => s.studentId === m.studentId);
                    if (student) {
                        student.groupId = group2Id;
                        student.status = 'Already in Group';
                    }
                });
            }
        });

        localStorage.setItem('groups', JSON.stringify(groups));
        localStorage.setItem('students', JSON.stringify(students));
        console.log(`Generated ${groups.length} pre-approved groups`);
    }

    initializeSubmissions() {
        if (localStorage.getItem('submissions')) return;

        const groups = JSON.parse(localStorage.getItem('groups') || '[]');
        const submissions = [];

        const approvedGroups = groups.filter(g => g.status === 'approved');
        
        approvedGroups.forEach(group => {
            const baseDate = new Date(group.approvedAt || group.createdAt);
            const submitter = group.members[0];

            // Proposal Submission
            const proposalDate = new Date(baseDate.getTime() + 5 * 24 * 60 * 60 * 1000);
            submissions.push({
                id: `SUB-${group.id}-PROP`,
                groupId: group.id,
                type: 'proposal',
                title: `${group.department} Final Year Project Proposal`,
                description: `Comprehensive project proposal for ${group.department} department final year project.`,
                status: 'Submitted',
                submittedBy: submitter.studentId,
                submittedByName: submitter.name,
                submittedDate: proposalDate.toISOString(),
                fileName: `${group.id}_proposal.pdf`,
                marks: null,
                remarks: null
            });

            // Mid Evaluation
            const midDate = new Date(baseDate.getTime() + 15 * 24 * 60 * 60 * 1000);
            const midMarks = 65 + Math.floor(Math.random() * 20);
            submissions.push({
                id: `SUB-${group.id}-MID`,
                groupId: group.id,
                type: 'mid-evaluation',
                title: 'Mid-Term Project Evaluation',
                description: 'Mid-term progress report and evaluation.',
                status: 'Reviewed',
                submittedBy: submitter.studentId,
                submittedByName: submitter.name,
                submittedDate: midDate.toISOString(),
                fileName: `${group.id}_mid_report.pdf`,
                marks: midMarks,
                maxMarks: 80,
                designMarks: Math.floor(midMarks * 0.25),
                functionalityMarks: Math.floor(midMarks * 0.30),
                documentationMarks: Math.floor(midMarks * 0.25),
                presentationMarks: Math.floor(midMarks * 0.20),
                remarks: midMarks >= 75 ? 'Excellent progress, keep it up!' : midMarks >= 60 ? 'Good progress, minor improvements needed.' : 'Needs significant improvement.',
                reviewedBy: 'Dr. Ahmad Hassan',
                reviewedDate: new Date(midDate.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString()
            });

            // Final Result
            const finalMarks = 70 + Math.floor(Math.random() * 21);
            let grade = 'B';
            if (finalMarks >= 85) grade = 'A';
            else if (finalMarks >= 80) grade = 'A-';
            else if (finalMarks >= 75) grade = 'B+';
            else if (finalMarks >= 70) grade = 'B';
            else if (finalMarks >= 65) grade = 'B-';

            submissions.push({
                id: `SUB-${group.id}-FINAL`,
                groupId: group.id,
                type: 'final-result',
                title: 'Final Project Evaluation Result',
                description: 'Final project submission and evaluation results.',
                status: 'Completed',
                submittedBy: submitter.studentId,
                submittedByName: submitter.name,
                submittedDate: new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                fileName: `${group.id}_final_report.pdf`,
                marks: finalMarks,
                maxMarks: 100,
                grade: grade,
                remarks: finalMarks >= 80 ? 'Outstanding work! Project demonstrates excellent technical skills and innovation.' : 
                        finalMarks >= 70 ? 'Good project with solid implementation and documentation.' : 
                        'Satisfactory completion of project requirements.',
                reviewedBy: 'Dr. Fatima Ali',
                reviewedDate: new Date(baseDate.getTime() + 35 * 24 * 60 * 60 * 1000).toISOString()
            });
        });

        localStorage.setItem('submissions', JSON.stringify(submissions));
        console.log(`Generated ${submissions.length} submissions`);
    }

    initializeNotifications() {
        if (localStorage.getItem('notifications')) return;

        const groups = JSON.parse(localStorage.getItem('groups') || '[]');
        const notifications = [];
        let notifId = 1;

        // Admin Notifications
        const adminNotifs = [
            { title: 'Welcome to PBL Management System', message: 'The new academic year PBL system is now active. Please form your groups.', type: 'info', date: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000) },
            { title: 'Group Formation Deadline', message: 'Last date to form project groups is approaching. Ensure you have 2-3 members.', type: 'warning', date: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000) },
            { title: 'Proposal Submission Guidelines', message: 'Updated guidelines for project proposal submission are now available.', type: 'info', date: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000) },
            { title: 'Mid Evaluation Schedule', message: 'Mid-term evaluations will begin next month. Prepare your progress reports.', type: 'info', date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) },
            { title: 'System Maintenance', message: 'Scheduled maintenance on Sunday 2-4 AM. System may be unavailable.', type: 'warning', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) }
        ];

        adminNotifs.forEach(notif => {
            notifications.push({
                id: `ADMIN-${notifId++}`,
                title: notif.title,
                message: notif.message,
                type: notif.type,
                source: 'admin',
                audience: 'all',
                sentDate: notif.date.toISOString(),
                read: false,
                targetGroups: null
            });
        });

        // Instructor Notifications for approved groups
        const approvedGroups = groups.filter(g => g.status === 'approved');
        approvedGroups.forEach(group => {
            // Group Approved
            notifications.push({
                id: `INST-${notifId++}`,
                title: 'Group Approved',
                message: `Your group "${group.name}" has been approved by ${group.instructor}.`,
                type: 'success',
                source: 'instructor',
                audience: 'group',
                targetGroup: group.id,
                sentDate: group.approvedAt,
                read: false
            });

            // Proposal Submitted
            notifications.push({
                id: `INST-${notifId++}`,
                title: 'Proposal Submitted',
                message: `Project proposal has been submitted by ${group.members[0].name} for your group.`,
                type: 'info',
                source: 'instructor',
                audience: 'group',
                targetGroup: group.id,
                sentDate: new Date(new Date(group.approvedAt).getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
                read: false
            });

            // Mid Evaluation Completed
            notifications.push({
                id: `INST-${notifId++}`,
                title: 'Mid Evaluation Completed',
                message: `Your group's mid-term evaluation has been completed. Check results section.`,
                type: 'success',
                source: 'instructor',
                audience: 'group',
                targetGroup: group.id,
                sentDate: new Date(new Date(group.approvedAt).getTime() + 18 * 24 * 60 * 60 * 1000).toISOString(),
                read: false
            });

            // Final Result Announced
            notifications.push({
                id: `INST-${notifId++}`,
                title: 'Final Result Announced',
                message: 'Final project evaluation results are now available. Congratulations to your group!',
                type: 'success',
                source: 'instructor',
                audience: 'group',
                targetGroup: group.id,
                sentDate: new Date(new Date(group.approvedAt).getTime() + 35 * 24 * 60 * 60 * 1000).toISOString(),
                read: false
            });
        });

        localStorage.setItem('notifications', JSON.stringify(notifications));
        console.log(`Generated ${notifications.length} notifications`);
    }

    initializeFeedback() {
        if (localStorage.getItem('feedback')) return;

        const groups = JSON.parse(localStorage.getItem('groups') || '[]');
        const feedback = [];
        let feedbackId = 1;

        const approvedGroups = groups.filter(g => g.status === 'approved');
        
        const feedbackTypes = ['Complaint', 'Suggestion'];
        const sampleMessages = [
            { type: 'Complaint', message: 'The evaluation criteria should be more transparent and shared before submissions.' },
            { type: 'Suggestion', message: 'It would be helpful to have more frequent check-ins with instructors during the project phase.' },
            { type: 'Suggestion', message: 'Please provide templates for project documentation to ensure consistency.' },
            { type: 'Complaint', message: 'Lab resources are often unavailable during peak hours. More allocation needed.' },
            { type: 'Suggestion', message: 'Consider adding peer review component to the evaluation process.' }
        ];

        approvedGroups.slice(0, 3).forEach((group, groupIndex) => {
            sampleMessages.forEach((msg, index) => {
                const member = group.members[index % group.members.length];
                feedback.push({
                    id: `FB-${feedbackId++}`,
                    studentId: member.studentId,
                    studentName: member.name,
                    groupId: group.id,
                    type: msg.type,
                    message: msg.message,
                    status: 'Submitted',
                    response: index < 3 ? 'Thank you for your feedback. We will review and consider for future improvements.' : null,
                    date: new Date(Date.now() - (20 - index) * 24 * 60 * 60 * 1000).toISOString()
                });
            });
        });

        localStorage.setItem('feedback', JSON.stringify(feedback));
        console.log(`Generated ${feedback.length} feedback entries`);
    }

    initializeDeadlines() {
        if (localStorage.getItem('deadlines')) return;

        const now = new Date();
        const deadlines = [
            {
                id: 'DL-001',
                title: 'Final Group Formation',
                description: 'Last date to form project groups and submit member details',
                deadline: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                type: 'urgent',
                category: 'group'
            },
            {
                id: 'DL-002',
                title: 'Project Proposal Submission',
                description: 'Submit detailed project proposal including scope, timeline, and requirements',
                deadline: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000).toISOString(),
                type: 'important',
                category: 'proposal'
            },
            {
                id: 'DL-003',
                title: 'Mid-Term Evaluation',
                description: 'Submit progress report and present mid-term implementation',
                deadline: new Date(now.getTime() + 56 * 24 * 60 * 60 * 1000).toISOString(),
                type: 'important',
                category: 'mid'
            },
            {
                id: 'DL-004',
                title: 'Final Project Submission',
                description: 'Complete project submission with documentation and presentation',
                deadline: new Date(now.getTime() + 98 * 24 * 60 * 60 * 1000).toISOString(),
                type: 'urgent',
                category: 'final'
            }
        ];

        localStorage.setItem('deadlines', JSON.stringify(deadlines));
        console.log(`Generated ${deadlines.length} deadlines`);
    }

    // Utility methods
    static getStudents() {
        return JSON.parse(localStorage.getItem('students') || '[]');
    }

    static getStudentById(studentId) {
        const students = StudentPanelData.getStudents();
        return students.find(s => s.studentId === studentId);
    }

    static getStudentsByDepartment(department) {
        const students = StudentPanelData.getStudents();
        return students.filter(s => s.department === department);
    }

    static getGroups() {
        return JSON.parse(localStorage.getItem('groups') || '[]');
    }

    static getGroupById(groupId) {
        const groups = StudentPanelData.getGroups();
        return groups.find(g => g.id === groupId);
    }

    static getSubmissions() {
        return JSON.parse(localStorage.getItem('submissions') || '[]');
    }

    static getNotifications() {
        return JSON.parse(localStorage.getItem('notifications') || '[]');
    }

    static getFeedback() {
        return JSON.parse(localStorage.getItem('feedback') || '[]');
    }

    static getDeadlines() {
        return JSON.parse(localStorage.getItem('deadlines') || '[]');
    }

    static saveStudents(students) {
        localStorage.setItem('students', JSON.stringify(students));
    }

    static saveGroups(groups) {
        localStorage.setItem('groups', JSON.stringify(groups));
    }

    static saveSubmissions(submissions) {
        localStorage.setItem('submissions', JSON.stringify(submissions));
    }

    static saveNotifications(notifications) {
        localStorage.setItem('notifications', JSON.stringify(notifications));
    }

    static saveFeedback(feedback) {
        localStorage.setItem('feedback', JSON.stringify(feedback));
    }

    static getDepartmentFromStudentId(studentId) {
        const code = studentId.split('-')[1];
        for (const [deptName, deptInfo] of Object.entries(DEPARTMENTS)) {
            if (deptInfo.code === code) return deptName;
        }
        return null;
    }

    static getStudentIdPattern(department) {
        const deptInfo = DEPARTMENTS[department];
        if (!deptInfo) return null;
        return `XXX-${deptInfo.code}`;
    }
}

// Initialize data on load
const studentPanelData = new StudentPanelData();
