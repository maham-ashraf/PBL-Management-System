// Student Authentication System
// Handles Student ID login (format: XXX-DEPT)

class StudentAuth {
    constructor() {
        this.validDepartments = {
            'IT': 'BSIT',
            'AI': 'BSAI', 
            'SE': 'BSSE',
            'RO': 'BSRO',
            'CB': 'BSCBS'
        };
        this.defaultPassword = '123456';
        this.initializeStudents();
        this.setupEventListeners();
    }

    // Initialize student data in localStorage
    initializeStudents() {
        const currentVersion = 'student_data_v1.0';
        const storedVersion = localStorage.getItem('student_data_version');
        
        // Reset if version changed or no data exists
        if (storedVersion !== currentVersion || !localStorage.getItem('students')) {
            localStorage.removeItem('students');
            const students = this.generateStudentData();
            localStorage.setItem('students', JSON.stringify(students));
            localStorage.setItem('student_data_version', currentVersion);
            console.log('Student data initialized:', students.length, 'students');
        }
    }
    
    // Reset all student data (for debugging)
    static resetStudentData() {
        localStorage.removeItem('students');
        localStorage.removeItem('student_data_version');
        localStorage.removeItem('loggedInUser');
        console.log('Student data reset. Refresh page to reinitialize.');
    }
    
    // List all students (for debugging)
    static listAllStudents() {
        const students = JSON.parse(localStorage.getItem('students') || '[]');
        console.table(students);
        return students;
    }
    
    // Verify student exists
    static verifyStudent(studentId) {
        const students = JSON.parse(localStorage.getItem('students') || '[]');
        const student = students.find(s => s.id === studentId.toUpperCase());
        if (student) {
            console.log('Student found:', student);
            return true;
        } else {
            console.log('Student not found:', studentId);
            return false;
        }
    }

    // Generate student data for all valid IDs (001-020 for each department)
    generateStudentData() {
        const students = [];
        const depts = Object.keys(this.validDepartments); // IT, AI, SE, RO, CB
        
        depts.forEach(deptCode => {
            for (let i = 1; i <= 20; i++) {
                const idNum = i.toString().padStart(3, '0');
                const studentId = `${idNum}-${deptCode}`;
                
                students.push({
                    id: studentId,
                    password: this.defaultPassword,
                    role: 'student',
                    department: this.validDepartments[deptCode],
                    departmentCode: deptCode,
                    name: `Student ${idNum}`,
                    email: `student${idNum}@${deptCode.toLowerCase()}.pbl.com`
                });
            }
        });
        
        // Log summary of generated data
        console.log('Generated students by department:');
        depts.forEach(dept => {
            const count = students.filter(s => s.departmentCode === dept).length;
            console.log(`  ${this.validDepartments[dept]} (${dept}): ${count} students`);
        });
        console.log(`Total: ${students.length} students`);
        
        return students;
    }

    // Validate Student ID format (XXX-DEPT)
    validateStudentId(studentId) {
        const pattern = /^\d{3}-(IT|AI|SE|RO|CB)$/;
        return pattern.test(studentId);
    }

    // Parse Student ID
    parseStudentId(studentId) {
        const parts = studentId.split('-');
        return {
            number: parts[0],
            deptCode: parts[1],
            department: this.validDepartments[parts[1]]
        };
    }

    // Authenticate student
    authenticate(studentId, password) {
        // Validate format first
        if (!this.validateStudentId(studentId)) {
            return { success: false, message: 'Invalid Student ID format. Use XXX-DEPT (e.g., 001-IT)' };
        }

        // Check if fields are empty
        if (!studentId || !password) {
            return { success: false, message: 'Please enter both Student ID and Password' };
        }

        // Get students from storage
        const students = JSON.parse(localStorage.getItem('students') || '[]');
        const student = students.find(s => s.id === studentId);

        if (!student) {
            return { success: false, message: 'Student ID not found' };
        }

        if (student.password !== password) {
            return { success: false, message: 'Invalid Student ID or Password' };
        }

        return { success: true, student: student };
    }

    // Login function
    login(studentId, password) {
        const result = this.authenticate(studentId, password);
        
        if (result.success) {
            // Store session data
            const sessionData = {
                id: result.student.id,
                role: 'student',
                department: result.student.department,
                departmentCode: result.student.departmentCode,
                name: result.student.name,
                email: result.student.email,
                loginTime: new Date().toISOString()
            };
            
            localStorage.setItem('loggedInUser', JSON.stringify(sessionData));
            
            return { success: true, redirect: 'student-dashboard.html' };
        }
        
        return result;
    }

    // Setup form event listeners
    setupEventListeners() {
        const form = document.getElementById('studentLoginForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    }

    // Handle login form submission
    handleLogin() {
        const studentIdInput = document.getElementById('studentId');
        const passwordInput = document.getElementById('password');
        const errorMessage = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');

        const studentId = studentIdInput.value.trim().toUpperCase();
        const password = passwordInput.value;

        // Clear previous errors
        if (errorMessage) {
            errorMessage.style.display = 'none';
        }

        // Attempt login
        const result = this.login(studentId, password);

        if (result.success) {
            // Show success message before redirect
            if (errorMessage && errorText) {
                errorMessage.style.background = '#D1FAE5';
                errorMessage.style.borderLeftColor = '#10B981';
                errorMessage.style.color = '#065F46';
                errorText.textContent = 'Login successful! Redirecting...';
                errorMessage.style.display = 'block';
            }
            
            // Redirect to student dashboard after short delay
            setTimeout(() => {
                window.location.href = result.redirect;
            }, 500);
        } else {
            // Show error message
            if (errorMessage && errorText) {
                errorMessage.style.background = '#FEE2E2';
                errorMessage.style.borderLeftColor = '#DC2626';
                errorMessage.style.color = '#DC2626';
                errorText.textContent = result.message || 'Invalid Student ID or Password';
                errorMessage.style.display = 'block';
            }
            
            // Shake animation on inputs
            studentIdInput.style.animation = 'shake 0.5s';
            passwordInput.style.animation = 'shake 0.5s';
            
            setTimeout(() => {
                studentIdInput.style.animation = '';
                passwordInput.style.animation = '';
            }, 500);
        }
    }

    // Check if student is logged in
    static isLoggedIn() {
        const user = localStorage.getItem('loggedInUser');
        if (!user) return false;
        
        try {
            const userData = JSON.parse(user);
            return userData.role === 'student';
        } catch {
            return false;
        }
    }

    // Get current student data
    static getCurrentStudent() {
        const user = localStorage.getItem('loggedInUser');
        if (!user) return null;
        
        try {
            return JSON.parse(user);
        } catch {
            return null;
        }
    }

    // Logout function
    static logout() {
        localStorage.removeItem('loggedInUser');
        window.location.href = 'student-login.html';
    }

    // Protect student dashboard - redirect if not logged in
    static protectRoute() {
        if (!StudentAuth.isLoggedIn()) {
            window.location.href = 'student-login.html';
            return false;
        }
        return true;
    }

    // Initialize dashboard with student data
    static initializeDashboard() {
        if (!StudentAuth.protectRoute()) return;

        const student = StudentAuth.getCurrentStudent();
        if (student) {
            // Update UI with student info
            const userNameEl = document.getElementById('userName');
            const userAvatarEl = document.getElementById('userAvatar');
            
            if (userNameEl) {
                userNameEl.textContent = student.name || student.id;
            }
            
            if (userAvatarEl) {
                userAvatarEl.textContent = (student.name || student.id).charAt(0).toUpperCase();
            }
        }
    }
}

// Add shake animation CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

// Initialize auth system when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on login page
    if (document.getElementById('studentLoginForm')) {
        new StudentAuth();
    }
    
    // Check if we're on the dashboard
    if (document.querySelector('.dashboard') && window.location.href.includes('student-dashboard')) {
        StudentAuth.initializeDashboard();
    }
});

// Global logout function for onclick handlers
function logout() {
    StudentAuth.logout();
}
