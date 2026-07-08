// Authentication System
class AuthSystem {
    constructor() {
        // Force reset demo data to match new requirements if version changed
        const currentVersion = 'data_version_1.3';
        if (localStorage.getItem('app_data_version') !== currentVersion) {
            localStorage.clear();
            localStorage.setItem('app_data_version', currentVersion);
        }
        this.initializeUsers();
        this.setupEventListeners();
    }

    initializeUsers() {
        // Initialize demo users if not exists
        if (!localStorage.getItem('users')) {
            const users = [
                {
                    id: 1,
                    email: 'admin@pbl.com',
                    password: '123456',
                    role: 'admin',
                    name: 'PBL Manager',
                    department: 'Administration'
                },
                {
                    id: 2,
                    email: 'instructor@pbl.com',
                    password: '123456',
                    role: 'instructor',
                    name: 'Dr. Ahmed Hassan',
                    department: 'Computer Science'
                },
                {
                    id: 3,
                    email: 'student1@pbl.com',
                    password: '123456',
                    role: 'student',
                    name: 'Ali Khan',
                    department: 'BSIT',
                    studentId: 'ST-001'
                },
                {
                    id: 4,
                    email: 'student2@pbl.com',
                    password: '123456',
                    role: 'student',
                    name: 'Sara Ahmed',
                    department: 'BSIT',
                    studentId: 'ST-002'
                },
                {
                    id: 5,
                    email: 'student3@pbl.com',
                    password: '123456',
                    role: 'student',
                    name: 'Usman Tariq',
                    department: 'BSCS',
                    studentId: 'ST-003'
                }
            ];
            localStorage.setItem('users', JSON.stringify(users));
        }

        // Initialize groups data
        if (!localStorage.getItem('groups')) {
            const groups = [
                {
                    id: 'GRP-001',
                    name: 'AI Innovators',
                    members: ['student1@pbl.com', 'student2@pbl.com'],
                    department: 'BSIT',
                    status: 'approved',
                    instructor: 'Dr. Ahmed Hassan',
                    createdBy: 'student1@pbl.com',
                    createdAt: '2026-04-13T10:00:00.000Z'
                }
            ];
            localStorage.setItem('groups', JSON.stringify(groups));
        }

        // Initialize submissions (proposals, mid-evals, final-evals)
        if (!localStorage.getItem('submissions')) {
            const submissions = [
                {
                    id: 'prop-001',
                    groupId: 'GRP-001',
                    type: 'proposal',
                    title: 'Smart Attendance System using AI',
                    description: 'AI powered attendance system.',
                    status: 'under review',
                    submittedBy: 'Ali Khan',
                    submittedByEmail: 'student1@pbl.com',
                    submittedDate: '2026-04-13T16:00:00.000Z',
                    fileName: 'smart_attendance_proposal.pdf'
                },
                {
                    id: 'mid-001',
                    groupId: 'GRP-001',
                    type: 'mid-evaluation',
                    title: 'Mid Evaluation',
                    status: 'reviewed',
                    designMarks: 17,
                    functionalityMarks: 18,
                    documentationMarks: 16,
                    presentationMarks: 17,
                    totalMarks: 68,
                    maxMarks: 80,
                    remarks: 'Good progress.',
                    reviewDate: '2026-04-13T18:00:00.000Z'
                },
                {
                    id: 'final-001',
                    groupId: 'GRP-001',
                    type: 'final-result',
                    title: 'Final Evaluation Result',
                    status: 'completed',
                    marks: 88,
                    maxMarks: 100,
                    grade: 'A',
                    remarks: 'Excellent work!',
                    gradedDate: '2026-04-13T19:00:00.000Z'
                }
            ];
            localStorage.setItem('submissions', JSON.stringify(submissions));
        }

        // Initialize notifications
        if (!localStorage.getItem('notifications')) {
            const notifications = [
                {
                    id: 'notif-001',
                    title: 'Group Approved',
                    type: 'success',
                    audience: 'students',
                    targetGroup: 'GRP-001',
                    message: 'Group AI Innovators has been approved',
                    sentDate: '2026-04-13T14:35:00.000Z'
                },
                {
                    id: 'notif-002',
                    title: 'Proposal Submitted',
                    type: 'info',
                    audience: 'students',
                    targetGroup: 'GRP-001',
                    message: 'Proposal submitted successfully',
                    sentDate: '2026-04-13T16:05:00.000Z'
                },
                {
                    id: 'notif-003',
                    title: 'Mid Evaluation Completed',
                    type: 'success',
                    audience: 'students',
                    targetGroup: 'GRP-001',
                    message: 'Mid evaluation completed',
                    sentDate: '2026-04-13T18:05:00.000Z'
                },
                {
                    id: 'notif-004',
                    title: 'Final Result Announced',
                    type: 'success',
                    audience: 'students',
                    targetGroup: 'GRP-001',
                    message: 'Final result announced',
                    sentDate: '2026-04-13T19:05:00.000Z'
                }
            ];
            localStorage.setItem('notifications', JSON.stringify(notifications));
        }

        // Initialize schedules if not exists
        if (!localStorage.getItem('schedules')) {
            localStorage.setItem('schedules', JSON.stringify([]));
        }

        // Initialize feedback if not exists
        if (!localStorage.getItem('feedback')) {
            localStorage.setItem('feedback', JSON.stringify([]));
        }
    }

    setupEventListeners() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Check if user is already logged in
        this.checkAuthStatus();
    }

    handleLogin() {
        const emailInput = document.getElementById('email').value.trim();
        const passwordInput = document.getElementById('password').value.trim();
        const roleInput = document.getElementById('role').value;

        if (!emailInput || !passwordInput || !roleInput) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Debugging: check if we have users
        if (users.length === 0) {
            this.initializeUsers();
            this.showNotification('System re-initializing. Please try again.', 'info');
            return;
        }

        const user = users.find(u => 
            u.email.toLowerCase() === emailInput.toLowerCase() && 
            u.password === passwordInput && 
            u.role === roleInput
        );

        if (user) {
            // Store logged in user (simplified structure as requested)
            const loggedInUser = {
                id: user.id,
                email: user.email,
                role: user.role,
                name: user.name
            };
            localStorage.setItem('loggedInUser', JSON.stringify(loggedInUser));
            
            this.showNotification(`Welcome back, ${user.name}!`, 'success');
            
            // Redirect to appropriate dashboard based on role
            setTimeout(() => {
                this.redirectToDashboard(user.role);
            }, 1500);
        } else {
            this.showNotification('Invalid credentials. Please try again.', 'error');
        }
    }

    checkAuthStatus() {
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser') || 'null');
        const currentPage = window.location.pathname.toLowerCase();
        
        // Only check auth status if we're on a protected page
        if (currentPage.includes('admin') || currentPage.includes('instructor') || currentPage.includes('student')) {
            if (!loggedInUser) {
                // No user logged in, redirect to login
                window.location.href = 'login.html';
                return;
            }
            
            // Check if user is accessing correct page for their role
            const userRole = loggedInUser.role;
            
            if (currentPage.includes('admin') && userRole !== 'admin') {
                // User is not admin but trying to access admin page
                this.redirectToDashboard(userRole);
                return;
            }
            
            if (currentPage.includes('instructor') && userRole !== 'instructor') {
                // User is not instructor but trying to access instructor page
                this.redirectToDashboard(userRole);
                return;
            }
            
            if (currentPage.includes('student') && userRole !== 'student') {
                // User is not student but trying to access student page
                this.redirectToDashboard(userRole);
                return;
            }
        }
    }

    redirectToDashboard(role) {
        // Redirect to role-specific HTML files as requested
        const dashboardMap = {
            'admin': 'admin.html',
            'instructor': 'instructor.html',
            'student': 'student.html'
        };
        
        const targetPage = dashboardMap[role] || 'index.html';
        window.location.href = targetPage;
    }

    logout() {
        localStorage.removeItem('loggedInUser');
        this.showNotification('Logged out successfully', 'info');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }

    clearSession() {
        localStorage.removeItem('loggedInUser');
    }

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('loggedInUser') || 'null');
    }

    isAuthenticated() {
        const user = JSON.parse(localStorage.getItem('loggedInUser') || 'null');
        return user !== null;
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (!notification) return;

        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
}

// Initialize auth system
const auth = new AuthSystem();

// Global functions for use in other files
function logout() {
    auth.logout();
}

function getCurrentUser() {
    return auth.getCurrentUser();
}

function isAuthenticated() {
    return auth.isAuthenticated();
}

function showNotification(message, type = 'info') {
    auth.showNotification(message, type);
}
