// Student Panel Authentication System
// Handles login with Student ID format and department detection

class StudentPanelAuth {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkExistingSession();
    }

    setupEventListeners() {
        const loginForm = document.getElementById('studentLoginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    }

    checkExistingSession() {
        // Only check on dashboard pages
        if (!window.location.pathname.includes('student-panel.html')) return;
        
        const session = this.getSession();
        if (!session || !session.user || this.isSessionExpired(session)) {
            this.clearSession();
            window.location.href = 'student-login.html';
            return false;
        }
        return true;
    }

    handleLogin() {
        const studentId = document.getElementById('studentId').value.trim().toUpperCase();
        const password = document.getElementById('password').value.trim();

        // Validation
        if (!studentId || !password) {
            this.showError('Please enter both Student ID and Password');
            return;
        }

        // Validate student ID format
        const idPattern = /^\d{3}-(IT|AI|SE|RO|CB)$/;
        if (!idPattern.test(studentId)) {
            this.showError('Invalid Student ID format. Use format: 001-IT, 015-AI, etc.');
            return;
        }

        // Find student
        const students = StudentPanelData.getStudents();
        const student = students.find(s => s.studentId === studentId);

        if (!student) {
            this.showError('Student ID not found. Please check your ID and try again.');
            return;
        }

        if (student.password !== password) {
            this.showError('Incorrect password. Default password is: 123456');
            return;
        }

        // Create session
        const session = {
            user: {
                id: student.id,
                studentId: student.studentId,
                name: student.name,
                email: student.email,
                department: student.department,
                groupId: student.groupId,
                role: 'student',
                cgpa: student.cgpa
            },
            loginTime: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
        };

        this.saveSession(session);
        
        // Show success and redirect
        this.showSuccess('Login successful! Redirecting...');
        setTimeout(() => {
            window.location.href = 'student-panel.html';
        }, 1000);
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');
        if (errorDiv && errorText) {
            errorText.textContent = message;
            errorDiv.classList.add('show');
            setTimeout(() => {
                errorDiv.classList.remove('show');
            }, 5000);
        }
    }

    showSuccess(message) {
        // Create a temporary success notification
        const btn = document.querySelector('.btn-login');
        if (btn) {
            btn.innerHTML = '<i class="fas fa-check"></i> ' + message;
            btn.style.background = '#4caf50';
        }
    }

    saveSession(session) {
        localStorage.setItem('studentPanelSession', JSON.stringify(session));
    }

    getSession() {
        const session = localStorage.getItem('studentPanelSession');
        return session ? JSON.parse(session) : null;
    }

    clearSession() {
        localStorage.removeItem('studentPanelSession');
    }

    isSessionExpired(session) {
        if (!session || !session.expiresAt) return true;
        const expiresAt = new Date(session.expiresAt);
        return new Date() > expiresAt;
    }

    logout() {
        this.clearSession();
        window.location.href = 'student-login.html';
    }

    getCurrentUser() {
        const session = this.getSession();
        return session ? session.user : null;
    }

    isAuthenticated() {
        const session = this.getSession();
        if (!session) return false;
        return !this.isSessionExpired(session);
    }

    // Update user data in session after changes (like group assignment)
    updateSessionUser(updatedUser) {
        const session = this.getSession();
        if (session) {
            session.user = { ...session.user, ...updatedUser };
            this.saveSession(session);
        }
    }

    // Get department name from student ID
    getDepartmentFromId(studentId) {
        const code = studentId.split('-')[1];
        const deptMap = {
            'IT': 'BSIT',
            'AI': 'BSAI',
            'SE': 'BSSE',
            'RO': 'BSRO',
            'CB': 'BSCBS'
        };
        return deptMap[code] || null;
    }
}

// Initialize auth system
const studentAuth = new StudentPanelAuth();

// Global functions for use in other files
function studentLogout() {
    studentAuth.logout();
}

function getCurrentStudent() {
    return studentAuth.getCurrentUser();
}

function isStudentAuthenticated() {
    return studentAuth.isAuthenticated();
}

function updateStudentSession(updatedData) {
    studentAuth.updateSessionUser(updatedData);
}

// Export for module usage if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StudentPanelAuth, studentAuth };
}
