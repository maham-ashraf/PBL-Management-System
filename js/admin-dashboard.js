// Refined Admin Dashboard JavaScript - PBL Management System
// Department-based instructor assignment, dynamic schedules/notifications, simplified evaluations

class AdminDashboard {
    constructor() {
        this.currentUser = null;
        this.currentEditingSchedule = null;
        this.currentEditingEvaluation = null;
        this.currentEditingFeedback = null;
        this.currentEditingInstructor = null;
        this.init();
    }

    // Department to Instructor mapping - one instructor per department
    getDepartmentInstructorMap() {
        return this.getFromLocalStorage('department_instructors', {});
    }

    saveDepartmentInstructorMap(map) {
        this.saveToLocalStorage('department_instructors', map);
    }

    getInstructorForDepartment(dept) {
        const map = this.getDepartmentInstructorMap();
        return map[dept] || null;
    }

    init() {
        // Check authentication using loggedInUser key
        this.currentUser = this.getCurrentUser();
        
        // If no user logged in, redirect to login
        if (!this.currentUser) {
            console.log('No user logged in, redirecting to login...');
            window.location.href = 'login.html';
            return;
        }
        
        // If user is not admin, redirect to appropriate dashboard
        if (this.currentUser.role !== 'admin') {
            console.log(`User role is ${this.currentUser.role}, not admin. Redirecting...`);
            const dashboardMap = {
                'instructor': 'instructor.html',
                'student': 'student.html'
            };
            const targetPage = dashboardMap[this.currentUser.role] || 'login.html';
            window.location.href = targetPage;
            return;
        }

        // Valid admin user - initialize dashboard
        console.log('Admin authenticated:', this.currentUser.email);
        this.setupEventListeners();
        this.loadUserData();
        this.showSection('dashboard');
    }

    getCurrentUser() {
        try {
            return JSON.parse(localStorage.getItem('loggedInUser') || 'null');
        } catch {
            return null;
        }
    }

    getFromLocalStorage(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error(`Error reading ${key}:`, error);
            return defaultValue;
        }
    }

    saveToLocalStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error(`Error saving ${key}:`, error);
            return false;
        }
    }

    setupEventListeners() {
        const navLinks = document.querySelectorAll('.nav-link[data-section]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });

        this.setupFormListeners();
        this.setupFilterListeners();
    }

    setupFormListeners() {
        const notificationForm = document.getElementById('notificationForm');
        if (notificationForm) {
            notificationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.sendNotification();
            });
        }

        const scheduleForm = document.getElementById('scheduleForm');
        if (scheduleForm) {
            scheduleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSchedule();
            });
        }

        const evaluationForm = document.getElementById('evaluationForm');
        if (evaluationForm) {
            evaluationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.approveEvaluation();
            });
        }

        const feedbackForm = document.getElementById('feedbackForm');
        if (feedbackForm) {
            feedbackForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveFeedbackResponse();
            });
        }

        const instructorForm = document.getElementById('instructorForm');
        if (instructorForm) {
            instructorForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateInstructorDepartment();
            });
        }
    }

    setupFilterListeners() {
        const groupSearch = document.getElementById('groupSearchInput');
        const groupDept = document.getElementById('groupFilterDept');
        const groupStatus = document.getElementById('groupFilterStatus');

        if (groupSearch) groupSearch.addEventListener('input', () => this.loadGroups());
        if (groupDept) groupDept.addEventListener('change', () => this.loadGroups());
        if (groupStatus) groupStatus.addEventListener('change', () => this.loadGroups());

        const evalType = document.getElementById('evaluationFilterType');
        const evalStatus = document.getElementById('evaluationFilterStatus');

        if (evalType) evalType.addEventListener('change', () => this.loadEvaluations());
        if (evalStatus) evalStatus.addEventListener('change', () => this.loadEvaluations());

        const notifSource = document.getElementById('notifFilterSource');
        if (notifSource) notifSource.addEventListener('change', () => this.loadNotifications());

        const fbType = document.getElementById('feedbackFilterType');
        const fbStatus = document.getElementById('feedbackFilterStatus');

        if (fbType) fbType.addEventListener('change', () => this.loadFeedback());
        if (fbStatus) fbStatus.addEventListener('change', () => this.loadFeedback());
    }

    loadUserData() {
        const userName = document.getElementById('userName');
        const userAvatar = document.getElementById('userAvatar');
        if (userName) userName.textContent = this.currentUser.name;
        if (userAvatar) userAvatar.textContent = this.currentUser.name.charAt(0).toUpperCase();
    }

    showSection(sectionName) {
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => section.style.display = 'none');

        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) targetSection.style.display = 'block';

        switch(sectionName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'groups':
                this.loadGroups();
                break;
            case 'instructors':
                this.loadInstructors();
                break;
            case 'schedule':
                this.loadSchedules();
                break;
            case 'evaluation':
                this.loadEvaluations();
                break;
            case 'notifications':
                this.loadNotifications();
                break;
            case 'feedback':
                this.loadFeedback();
                break;
        }
    }

    formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    loadDashboardData() {
        const analytics = this.calculateAnalytics();
        this.updateAnalyticsCards(analytics);
        this.loadProgressTracker();
        this.loadDepartmentStats();
        this.loadRecentActivity();
    }

    calculateAnalytics() {
        const students = this.getFromLocalStorage('students', []);
        const users = this.getFromLocalStorage('users', []);
        const groups = this.getFromLocalStorage('groups', []);
        const schedules = this.getFromLocalStorage('admin_schedules', []);
        const evaluations = this.getFromLocalStorage('admin_evaluations', []);

        const allStudents = students.length > 0 ? students : users.filter(u => u.role === 'student');
        const instructors = this.getFromLocalStorage('instructor_stats', []);

        return {
            totalStudents: allStudents.length,
            totalGroups: groups.length,
            totalInstructors: instructors.length || users.filter(u => u.role === 'instructor').length,
            totalSchedules: schedules.length,
            pendingEvaluations: evaluations.filter(e => e.status === 'Pending').length,
            completedEvaluations: evaluations.filter(e => e.status === 'Approved' || e.status === 'Rejected').length
        };
    }

    updateAnalyticsCards(analytics) {
        const elements = {
            'analyticsStudents': analytics.totalStudents,
            'analyticsGroups': analytics.totalGroups,
            'analyticsInstructors': analytics.totalInstructors,
            'analyticsPendingEvals': analytics.pendingEvaluations,
            'analyticsCompletedEvals': analytics.completedEvaluations,
            'analyticsSchedules': analytics.totalSchedules
        };

        Object.entries(elements).forEach(([id, value]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        });
    }

    loadProgressTracker() {
        const groups = this.getFromLocalStorage('groups', []);
        const evaluations = this.getFromLocalStorage('admin_evaluations', []);
        const notifications = this.getFromLocalStorage('admin_notifications', []);
        const schedules = this.getFromLocalStorage('admin_schedules', []);

        const maxSchedules = 10, maxEvaluations = 15, maxNotifications = 20, maxGroups = 10;

        const scheduleProgress = Math.min((schedules.length / maxSchedules) * 100, 100);
        const evalProgress = Math.min((evaluations.filter(e => e.status !== 'Pending').length / maxEvaluations) * 100, 100);
        const notifProgress = Math.min((notifications.filter(n => n.read).length / maxNotifications) * 100, 100);
        const groupProgress = Math.min((groups.filter(g => g.status === 'completed' || g.status === 'approved').length / maxGroups) * 100, 100);

        const overallProgress = Math.round((scheduleProgress + evalProgress + notifProgress + groupProgress) / 4);

        const progressBar = document.getElementById('systemProgressBar');
        const progressPercentage = document.getElementById('progressPercentage');

        if (progressBar) {
            progressBar.style.width = `${overallProgress}%`;
            const span = progressBar.querySelector('span');
            if (span) span.textContent = `${overallProgress}%`;
        }
        if (progressPercentage) progressPercentage.textContent = `${overallProgress}%`;

        const els = {
            'progressSchedules': Math.round(scheduleProgress),
            'progressEvaluations': Math.round(evalProgress),
            'progressNotifications': Math.round(notifProgress),
            'progressGroups': Math.round(groupProgress)
        };

        Object.entries(els).forEach(([id, value]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = `${value}%`;
        });
    }

    loadDepartmentStats() {
        const students = this.getFromLocalStorage('students', []);
        const users = this.getFromLocalStorage('users', []);
        const allStudents = students.length > 0 ? students : users.filter(u => u.role === 'student');

        const deptCounts = { BSIT: 0, BSAI: 0, BSSE: 0, BSRO: 0, BSCBS: 0 };
        allStudents.forEach(student => {
            const dept = student.department;
            if (dept && deptCounts.hasOwnProperty(dept)) {
                deptCounts[dept]++;
            }
        });

        const deptIds = { 'deptBSIT': 'BSIT', 'deptBSAI': 'BSAI', 'deptBSSE': 'BSSE', 'deptBSRO': 'BSRO', 'deptBSCBS': 'BSCBS' };
        Object.entries(deptIds).forEach(([id, dept]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = `${deptCounts[dept]} students`;
        });
    }

    loadRecentActivity() {
        const container = document.getElementById('recentActivity');
        if (!container) return;

        const submissions = this.getFromLocalStorage('submissions', []);
        const groups = this.getFromLocalStorage('groups', []);
        const schedules = this.getFromLocalStorage('admin_schedules', []);
        const feedback = this.getFromLocalStorage('admin_feedback', []);

        const activities = [];

        groups.slice(-3).reverse().forEach(group => {
            activities.push({
                type: 'group',
                message: `New group "${group.name}" created in ${group.department}`,
                date: group.createdAt || group.approvedAt || new Date().toISOString(),
                icon: 'fa-users',
                color: '#667eea'
            });
        });

        schedules.slice(-2).reverse().forEach(schedule => {
            activities.push({
                type: 'schedule',
                message: `Schedule created: ${schedule.title}`,
                date: schedule.createdAt || new Date().toISOString(),
                icon: 'fa-calendar-alt',
                color: '#43e97b'
            });
        });

        submissions.slice(-3).reverse().forEach(submission => {
            activities.push({
                type: 'submission',
                message: `${submission.type} submitted by ${submission.studentName || submission.groupId}`,
                date: submission.submittedDate || submission.submittedAt || new Date().toISOString(),
                icon: 'fa-file-alt',
                color: '#f5576c'
            });
        });

        feedback.slice(-2).reverse().forEach(item => {
            activities.push({
                type: 'feedback',
                message: `New ${item.type.toLowerCase()} from ${item.studentName}`,
                date: item.submittedDate || new Date().toISOString(),
                icon: 'fa-comment',
                color: '#ff9800'
            });
        });

        activities.sort((a, b) => new Date(b.date) - new Date(a.date));

        if (activities.length === 0) {
            container.innerHTML = '<p style="color: #888; text-align: center; padding: 30px;">No recent activity</p>';
            return;
        }

        const html = activities.slice(0, 6).map(activity => `
            <div style="display: flex; align-items: flex-start; gap: 15px; padding: 12px; border-bottom: 1px solid #eee;">
                <div style="width: 40px; height: 40px; background: ${activity.color}20; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: ${activity.color};">
                    <i class="fas ${activity.icon}"></i>
                </div>
                <div style="flex: 1;">
                    <p style="margin: 0 0 5px 0; font-size: 14px;">${activity.message}</p>
                    <small style="color: #888;">${this.formatDate(activity.date)}</small>
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    loadGroups() {
        const tbody = document.getElementById('groupsTableBody');
        if (!tbody) return;

        const groups = this.getFromLocalStorage('groups', []);
        const deptInstructorMap = this.getDepartmentInstructorMap();
        const searchTerm = document.getElementById('groupSearchInput')?.value.toLowerCase() || '';
        const deptFilter = document.getElementById('groupFilterDept')?.value || '';
        const statusFilter = document.getElementById('groupFilterStatus')?.value || '';

        let filteredGroups = groups;

        if (searchTerm) {
            filteredGroups = filteredGroups.filter(g =>
                (g.name && g.name.toLowerCase().includes(searchTerm)) ||
                (g.id && g.id.toLowerCase().includes(searchTerm))
            );
        }
        if (deptFilter) {
            filteredGroups = filteredGroups.filter(g => g.department === deptFilter);
        }
        if (statusFilter) {
            filteredGroups = filteredGroups.filter(g => g.status && g.status.toLowerCase() === statusFilter.toLowerCase());
        }

        if (filteredGroups.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 30px; color: #888;">No groups found</td></tr>';
            return;
        }

        const html = filteredGroups.map(group => {
            const members = group.members || [];
            const memberNames = members.map(m => m.name || m.studentId).join(', ');
            const displayStatus = group.status || 'pending';
            // Get instructor from department mapping
            const deptInstructor = deptInstructorMap[group.department];
            const instructorDisplay = deptInstructor ? deptInstructor.name : 'No Dept Instructor';

            return `
                <tr>
                    <td><strong>${group.id}</strong></td>
                    <td>${group.name || 'Unnamed Group'}</td>
                    <td>${memberNames || 'No members'}</td>
                    <td>${instructorDisplay}</td>
                    <td>${group.department || '-'}</td>
                    <td><span class="badge badge-${displayStatus.toLowerCase()}">${displayStatus}</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="adminDashboard.viewGroupDetails('${group.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        tbody.innerHTML = html;
    }

    viewGroupDetails(groupId) {
        const groups = this.getFromLocalStorage('groups', []);
        const deptInstructorMap = this.getDepartmentInstructorMap();
        const group = groups.find(g => g.id === groupId);
        if (!group) {
            this.showToast('Group not found', 'error');
            return;
        }

        const members = group.members || [];
        const memberList = members.map(m => `<li>${m.name || m.studentId} (${m.studentId})</li>`).join('');
        const deptInstructor = deptInstructorMap[group.department];
        const instructorDisplay = deptInstructor ? `${deptInstructor.name} (Dept Instructor)` : 'No Department Instructor Assigned';

        const content = `
            <div style="padding: 20px;">
                <h4>${group.name}</h4>
                <p><strong>ID:</strong> ${group.id}</p>
                <p><strong>Department:</strong> ${group.department}</p>
                <p><strong>Status:</strong> <span class="badge badge-${group.status || 'pending'}">${group.status || 'Pending'}</span></p>
                <p><strong>Instructor:</strong> ${instructorDisplay}</p>
                <p><strong>Members:</strong></p>
                <ul>${memberList || '<li>No members</li>'}</ul>
                <p><strong>Created:</strong> ${this.formatDate(group.createdAt)}</p>
            </div>
        `;

        this.showModal('Group Details', content);
    }

    loadInstructors() {
        const tbody = document.getElementById('instructorsTableBody');
        const totalEl = document.getElementById('instructorTotal');
        const activeEl = document.getElementById('instructorActive');

        if (!tbody) return;

        let instructors = this.getFromLocalStorage('instructor_stats', []);
        const deptInstructorMap = this.getDepartmentInstructorMap();

        if (instructors.length === 0) {
            const users = this.getFromLocalStorage('users', []);
            const instructorUsers = users.filter(u => u.role === 'instructor');
            instructors = instructorUsers.map((u, i) => ({
                instructorId: u.id || `INST-${i + 1}`,
                name: u.name,
                email: u.email,
                department: u.department || 'BSIT',
                groupsHandled: 0,
                evaluationsCompleted: 0,
                joinedDate: new Date().toISOString()
            }));
        }

        // Count groups per department based on department-instructor mapping
        const groups = this.getFromLocalStorage('groups', []);
        instructors.forEach(inst => {
            // Count groups in departments where this instructor is assigned
            let groupCount = 0;
            Object.entries(deptInstructorMap).forEach(([dept, instructorData]) => {
                if (instructorData && instructorData.id === inst.instructorId) {
                    groupCount += groups.filter(g => g.department === dept).length;
                }
            });
            inst.groupsHandled = groupCount;
        });

        if (totalEl) totalEl.textContent = instructors.length;
        if (activeEl) activeEl.textContent = instructors.filter(i => i.groupsHandled > 0).length;

        if (instructors.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #888;">No instructors found</td></tr>';
            return;
        }

        const html = instructors.map(inst => `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="width: 35px; height: 35px; background: #667eea; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">
                            ${inst.name.charAt(0)}
                        </div>
                        <span>${inst.name}</span>
                    </div>
                </td>
                <td>${inst.email}</td>
                <td><span class="badge badge-primary">${inst.department}</span></td>
                <td>${inst.groupsHandled}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="adminDashboard.editInstructor('${inst.instructorId}')">
                        <i class="fas fa-edit"></i> Assign Dept
                    </button>
                </td>
            </tr>
        `).join('');

        tbody.innerHTML = html;
    }

    editInstructor(instructorId) {
        const instructors = this.getFromLocalStorage('instructor_stats', []);
        const instructor = instructors.find(i => i.instructorId === instructorId);

        if (!instructor) {
            this.showToast('Instructor not found', 'error');
            return;
        }

        this.currentEditingInstructor = instructorId;
        const instructorName = document.getElementById('instructorName');
        const instructorIdInput = document.getElementById('instructorId');
        const instructorDept = document.getElementById('instructorDept');

        if (instructorName) instructorName.textContent = instructor.name;
        if (instructorIdInput) instructorIdInput.value = instructorId;
        
        // Show currently assigned department if any
        const deptMap = this.getDepartmentInstructorMap();
        let currentDept = '';
        Object.entries(deptMap).forEach(([dept, instData]) => {
            if (instData && instData.id === instructorId) {
                currentDept = dept;
            }
        });
        
        if (instructorDept) instructorDept.value = currentDept || instructor.department;

        const modal = document.getElementById('instructorModal');
        if (modal) modal.style.display = 'flex';
    }

    updateInstructorDepartment() {
        const instructorId = document.getElementById('instructorId')?.value;
        const selectedDepartment = document.getElementById('instructorDept')?.value;

        if (!instructorId || !selectedDepartment) {
            this.showToast('Please select an instructor and department', 'error');
            return;
        }

        const instructors = this.getFromLocalStorage('instructor_stats', []);
        const instructor = instructors.find(i => i.instructorId === instructorId);
        
        if (!instructor) {
            this.showToast('Instructor not found', 'error');
            return;
        }

        // Get current department mapping
        const deptMap = this.getDepartmentInstructorMap();
        
        // Remove this instructor from any other departments they were assigned to
        Object.keys(deptMap).forEach(dept => {
            if (deptMap[dept] && deptMap[dept].id === instructorId) {
                delete deptMap[dept];
            }
        });
        
        // Assign this instructor to the selected department
        deptMap[selectedDepartment] = {
            id: instructorId,
            name: instructor.name,
            email: instructor.email
        };
        
        // Update instructor's department field for consistency
        const instIndex = instructors.findIndex(i => i.instructorId === instructorId);
        if (instIndex !== -1) {
            instructors[instIndex].department = selectedDepartment;
            this.saveToLocalStorage('instructor_stats', instructors);
        }
        
        this.saveDepartmentInstructorMap(deptMap);
        this.showToast(`${instructor.name} assigned to ${selectedDepartment}`, 'success');
        this.closeInstructorModal();
        this.loadInstructors();
        this.loadGroups(); // Refresh groups to show updated instructor
    }

    closeInstructorModal() {
        const modal = document.getElementById('instructorModal');
        if (modal) modal.style.display = 'none';
        this.currentEditingInstructor = null;
    }

    loadSchedules() {
        const tbody = document.getElementById('scheduleTableBody');
        if (!tbody) return;

        const schedules = this.getFromLocalStorage('admin_schedules', []);

        if (schedules.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 30px; color: #888;">No schedules found</td></tr>';
            return;
        }

        const html = schedules.map(schedule => `
            <tr>
                <td><strong>${schedule.id}</strong></td>
                <td>${schedule.title}</td>
                <td>${this.formatDate(schedule.date)}</td>
                <td>${schedule.time}</td>
                <td>${schedule.room}</td>
                <td>${schedule.instructor}</td>
                <td>${schedule.department}</td>
                <td><span class="badge badge-info">${schedule.type}</span></td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="adminDashboard.editSchedule('${schedule.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="adminDashboard.deleteSchedule('${schedule.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                    <button class="btn btn-sm btn-success" onclick="adminDashboard.sendScheduleNotification('${schedule.id}')" title="Notify students/instructors">
                        <i class="fas fa-paper-plane"></i> Send
                    </button>
                </td>
            </tr>
        `).join('');

        tbody.innerHTML = html;
    }

    showAddScheduleModal() {
        this.currentEditingSchedule = null;
        const title = document.getElementById('scheduleModalTitle');
        const form = document.getElementById('scheduleForm');
        const idInput = document.getElementById('scheduleId');

        if (title) title.textContent = 'Create Schedule';
        if (form) form.reset();
        if (idInput) idInput.value = '';

        this.loadInstructorDropdown();

        const modal = document.getElementById('scheduleModal');
        if (modal) modal.style.display = 'flex';
    }

    editSchedule(scheduleId) {
        const schedules = this.getFromLocalStorage('admin_schedules', []);
        const schedule = schedules.find(s => s.id === scheduleId);

        if (!schedule) {
            this.showToast('Schedule not found', 'error');
            return;
        }

        this.currentEditingSchedule = scheduleId;

        document.getElementById('scheduleId').value = scheduleId;
        document.getElementById('scheduleTitle').value = schedule.title;
        document.getElementById('scheduleType').value = schedule.type;
        document.getElementById('scheduleDate').value = schedule.date;
        document.getElementById('scheduleTime').value = schedule.time;
        document.getElementById('scheduleRoom').value = schedule.room;
        document.getElementById('scheduleDept').value = schedule.department;

        this.loadInstructorDropdown(schedule.instructorId);

        document.getElementById('scheduleModalTitle').textContent = 'Edit Schedule';
        document.getElementById('scheduleModal').style.display = 'flex';
    }

    loadInstructorDropdown(selectedId = '') {
        const instructors = this.getFromLocalStorage('instructor_stats', []);
        const select = document.getElementById('scheduleInstructor');

        if (!select) return;

        const options = instructors.map(i => 
            `<option value="${i.instructorId}" ${i.instructorId === selectedId ? 'selected' : ''}>${i.name}</option>`
        ).join('');

        select.innerHTML = '<option value="">Select Instructor</option>' + options;
    }

    saveSchedule() {
        const scheduleData = {
            title: document.getElementById('scheduleTitle').value,
            type: document.getElementById('scheduleType').value,
            date: document.getElementById('scheduleDate').value,
            time: document.getElementById('scheduleTime').value,
            room: document.getElementById('scheduleRoom').value,
            department: document.getElementById('scheduleDept').value,
            instructorId: document.getElementById('scheduleInstructor').value
        };

        if (!scheduleData.title || !scheduleData.date || !scheduleData.instructorId) {
            this.showToast('Please fill all required fields', 'error');
            return;
        }

        const instructors = this.getFromLocalStorage('instructor_stats', []);
        const instructor = instructors.find(i => i.instructorId === scheduleData.instructorId);
        scheduleData.instructor = instructor ? instructor.name : 'Not Assigned';

        const schedules = this.getFromLocalStorage('admin_schedules', []);

        if (this.currentEditingSchedule) {
            const index = schedules.findIndex(s => s.id === this.currentEditingSchedule);
            if (index !== -1) {
                schedules[index] = { ...schedules[index], ...scheduleData };
                this.showToast('Schedule updated successfully', 'success');
            }
        } else {
            scheduleData.id = 'SCH-' + String(schedules.length + 1).padStart(3, '0');
            scheduleData.createdAt = new Date().toISOString();
            schedules.push(scheduleData);
            this.showToast('Schedule created successfully', 'success');
        }

        this.saveToLocalStorage('admin_schedules', schedules);
        this.closeScheduleModal();
        this.loadSchedules();
        this.loadDashboardData();
    }

    deleteSchedule(scheduleId) {
        if (!confirm('Are you sure you want to delete this schedule?')) return;

        let schedules = this.getFromLocalStorage('admin_schedules', []);
        schedules = schedules.filter(s => s.id !== scheduleId);
        this.saveToLocalStorage('admin_schedules', schedules);

        this.showToast('Schedule deleted successfully', 'success');
        this.loadSchedules();
    }

    sendScheduleNotification(scheduleId) {
        const schedules = this.getFromLocalStorage('admin_schedules', []);
        const schedule = schedules.find(s => s.id === scheduleId);

        if (!schedule) {
            this.showToast('Schedule not found', 'error');
            return;
        }

        // Show modal to select Send To option
        const content = `
            <div style="padding: 20px;">
                <p><strong>Schedule:</strong> ${schedule.title}</p>
                <p><strong>Department:</strong> ${schedule.department}</p>
                <p><strong>Date:</strong> ${this.formatDate(schedule.date)} at ${schedule.time}</p>
                <p style="margin-top: 15px;"><strong>Send To:</strong></p>
                <select id="scheduleSendTo" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px; margin-top: 5px;">
                    <option value="both">Students & Instructors</option>
                    <option value="students">Students Only</option>
                    <option value="instructors">Instructors Only</option>
                </select>
            </div>
        `;

        this.showModal('Send Schedule Notification', content, [
            { text: 'Cancel', class: 'btn-secondary', action: 'close' },
            { text: 'Send', class: 'btn-success', action: 'send', handler: () => {
                const sendTo = document.getElementById('scheduleSendTo').value;
                this.distributeScheduleNotification(schedule, sendTo);
                this.closeModal();
            }}
        ]);
    }

    distributeScheduleNotification(schedule, sendTo) {
        const timestamp = new Date().toISOString();
        const notifId = 'SCH-' + Date.now();
        
        // Admin notifications record
        const adminNotifications = this.getFromLocalStorage('admin_notifications', []);
        adminNotifications.unshift({
            id: notifId,
            title: `Schedule: ${schedule.title}`,
            message: `${schedule.title} for ${schedule.department} on ${this.formatDate(schedule.date)}`,
            type: 'info',
            audience: sendTo,
            targetDepartment: schedule.department,
            source: 'admin',
            timestamp: timestamp,
            read: false
        });
        this.saveToLocalStorage('admin_notifications', adminNotifications);

        // Prepare notification object
        const scheduleNotif = {
            id: notifId,
            title: schedule.title,
            message: `${schedule.title} scheduled for ${this.formatDate(schedule.date)} at ${schedule.time} in ${schedule.room}. Department: ${schedule.department}`,
            date: timestamp,
            read: false,
            type: 'schedule',
            department: schedule.department
        };

        // Send to Students
        if (sendTo === 'students' || sendTo === 'both') {
            const studentNotifications = this.getFromLocalStorage('notifications', []);
            studentNotifications.push(scheduleNotif);
            this.saveToLocalStorage('notifications', studentNotifications);
        }

        // Send to Instructors
        if (sendTo === 'instructors' || sendTo === 'both') {
            const instructorNotifications = this.getFromLocalStorage('instructor_notifications', []);
            instructorNotifications.push(scheduleNotif);
            this.saveToLocalStorage('instructor_notifications', instructorNotifications);
        }

        this.showToast(`Schedule notification sent to ${sendTo}`, 'success');
        this.loadNotifications();
    }

    closeScheduleModal() {
        const modal = document.getElementById('scheduleModal');
        if (modal) modal.style.display = 'none';
        this.currentEditingSchedule = null;
    }

    refreshSchedules() {
        this.loadSchedules();
        this.showToast('Schedules refreshed', 'info');
    }

    loadEvaluations() {
        const tbody = document.getElementById('evaluationsTableBody');
        if (!tbody) return;

        let evaluations = this.getFromLocalStorage('admin_evaluations', []);
        const typeFilter = document.getElementById('evaluationFilterType')?.value || '';

        if (typeFilter) evaluations = evaluations.filter(e => e.type === typeFilter);

        if (evaluations.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 30px; color: #888;">No evaluations found</td></tr>';
            return;
        }

        const html = evaluations.map(evalItem => `
            <tr>
                <td><strong>${evalItem.id}</strong></td>
                <td>${evalItem.groupName}</td>
                <td>${evalItem.department || '-'}</td>
                <td>${evalItem.instructorName}</td>
                <td>${evalItem.type}</td>
                <td>${this.formatDate(evalItem.submittedDate)}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="adminDashboard.viewEvaluation('${evalItem.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="adminDashboard.downloadEvaluation('${evalItem.id}')">
                        <i class="fas fa-download"></i> Download
                    </button>
                </td>
            </tr>
        `).join('');

        tbody.innerHTML = html;
    }

    viewEvaluation(evalId) {
        const evaluations = this.getFromLocalStorage('admin_evaluations', []);
        const evalItem = evaluations.find(e => e.id === evalId);

        if (!evalItem) {
            this.showToast('Evaluation not found', 'error');
            return;
        }

        // Store current evaluation ID for download button
        this.currentEvaluationId = evalId;

        const content = `
            <div style="padding: 0;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                    <h4 style="margin: 0 0 10px 0; font-size: 18px;">${evalItem.title || 'Evaluation Report'}</h4>
                    <p style="margin: 0; opacity: 0.9; font-size: 14px;">${evalItem.type} Evaluation</p>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Group</p>
                        <p style="margin: 0; font-weight: 600; color: #333;">${evalItem.groupName}</p>
                        <p style="margin: 5px 0 0 0; font-size: 12px; color: #888;">${evalItem.groupId}</p>
                    </div>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Department</p>
                        <p style="margin: 0; font-weight: 600; color: #333;">${evalItem.department || 'N/A'}</p>
                    </div>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Instructor</p>
                        <p style="margin: 0; font-weight: 600; color: #333;">${evalItem.instructorName}</p>
                    </div>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Submission Date</p>
                        <p style="margin: 0; font-weight: 600; color: #333;">${this.formatDate(evalItem.submittedDate)}</p>
                    </div>
                </div>
                
                <h5 style="margin: 20px 0 15px 0; padding-bottom: 10px; border-bottom: 2px solid #eee; color: #333;">Evaluation Scores</h5>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px;">
                    ${evalItem.marks !== null ? `
                    <div style="text-align: center; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; opacity: 0.9;">Total Marks</p>
                        <p style="margin: 0; font-size: 28px; font-weight: 700;">${evalItem.marks}/${evalItem.maxMarks}</p>
                    </div>
                    ` : ''}
                    ${evalItem.grade ? `
                    <div style="text-align: center; padding: 20px; background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; opacity: 0.9;">Grade</p>
                        <p style="margin: 0; font-size: 28px; font-weight: 700;">${evalItem.grade}</p>
                    </div>
                    ` : ''}
                    ${evalItem.designMarks !== undefined ? `
                    <div style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 11px; color: #666;">Design</p>
                        <p style="margin: 0; font-size: 20px; font-weight: 600; color: #667eea;">${evalItem.designMarks}</p>
                    </div>
                    ` : ''}
                    ${evalItem.functionalityMarks !== undefined ? `
                    <div style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 11px; color: #666;">Functionality</p>
                        <p style="margin: 0; font-size: 20px; font-weight: 600; color: #667eea;">${evalItem.functionalityMarks}</p>
                    </div>
                    ` : ''}
                    ${evalItem.documentationMarks !== undefined ? `
                    <div style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 11px; color: #666;">Documentation</p>
                        <p style="margin: 0; font-size: 20px; font-weight: 600; color: #667eea;">${evalItem.documentationMarks}</p>
                    </div>
                    ` : ''}
                    ${evalItem.presentationMarks !== undefined ? `
                    <div style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 11px; color: #666;">Presentation</p>
                        <p style="margin: 0; font-size: 20px; font-weight: 600; color: #667eea;">${evalItem.presentationMarks}</p>
                    </div>
                    ` : ''}
                </div>
                
                ${evalItem.remarks ? `
                <div style="margin-top: 20px; padding: 15px; background: #fff3e0; border-left: 4px solid #ff9800; border-radius: 8px;">
                    <p style="margin: 0 0 8px 0; font-weight: 600; color: #f57c00; font-size: 14px;">Remarks</p>
                    <p style="margin: 0; color: #666; font-size: 14px; line-height: 1.5;">${evalItem.remarks}</p>
                </div>
                ` : ''}
            </div>
        `;

        // Update modal content
        document.getElementById('evaluationViewContent').innerHTML = content;
        
        // Setup download button
        const downloadBtn = document.getElementById('downloadEvalBtn');
        downloadBtn.onclick = () => this.downloadEvaluation(evalId);
        
        // Show modal
        document.getElementById('evaluationModal').style.display = 'flex';
    }

    downloadEvaluation(evalId) {
        const evaluations = this.getFromLocalStorage('admin_evaluations', []);
        const evalItem = evaluations.find(e => e.id === evalId);

        if (!evalItem) {
            this.showToast('Evaluation not found', 'error');
            return;
        }

        // Generate PDF using jsPDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 20;
        const contentWidth = pageWidth - (margin * 2);
        
        // Header with background
        doc.setFillColor(102, 126, 234);
        doc.rect(0, 0, pageWidth, 50, 'F');
        
        // Title
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('PBL Evaluation Report', pageWidth / 2, 30, { align: 'center' });
        
        // Reset text color
        doc.setTextColor(51, 51, 51);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        
        let y = 70;
        
        // Section: Basic Information
        doc.setFillColor(240, 240, 240);
        doc.rect(margin, y - 5, contentWidth, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('Basic Information', margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        y += 15;
        
        const basicInfo = [
            ['Evaluation ID:', evalItem.id],
            ['Group Name:', evalItem.groupName],
            ['Group ID:', evalItem.groupId],
            ['Department:', evalItem.department || 'N/A'],
            ['Instructor:', evalItem.instructorName],
            ['Evaluation Type:', evalItem.type],
            ['Submission Date:', this.formatDate(evalItem.submittedDate)]
        ];
        
        basicInfo.forEach(([label, value]) => {
            doc.setFont('helvetica', 'bold');
            doc.text(label, margin, y);
            doc.setFont('helvetica', 'normal');
            doc.text(String(value), margin + 50, y);
            y += 10;
        });
        
        y += 10;
        
        // Section: Evaluation Scores
        doc.setFillColor(240, 240, 240);
        doc.rect(margin, y - 5, contentWidth, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('Evaluation Scores', margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        y += 15;
        
        if (evalItem.marks !== null) {
            doc.setFont('helvetica', 'bold');
            doc.text('Total Marks:', margin, y);
            doc.setFont('helvetica', 'normal');
            doc.text(`${evalItem.marks} / ${evalItem.maxMarks}`, margin + 50, y);
            y += 10;
        }
        
        if (evalItem.grade) {
            doc.setFont('helvetica', 'bold');
            doc.text('Grade:', margin, y);
            doc.setTextColor(76, 175, 80);
            doc.setFont('helvetica', 'bold');
            doc.text(evalItem.grade, margin + 50, y);
            doc.setTextColor(51, 51, 51);
            doc.setFont('helvetica', 'normal');
            y += 10;
        }
        
        // Detailed marks
        const detailMarks = [
            ['Design Marks:', evalItem.designMarks],
            ['Functionality Marks:', evalItem.functionalityMarks],
            ['Documentation Marks:', evalItem.documentationMarks],
            ['Presentation Marks:', evalItem.presentationMarks]
        ];
        
        detailMarks.forEach(([label, value]) => {
            if (value !== undefined && value !== null) {
                doc.setFont('helvetica', 'bold');
                doc.text(label, margin, y);
                doc.setFont('helvetica', 'normal');
                doc.text(String(value), margin + 50, y);
                y += 10;
            }
        });
        
        y += 10;
        
        // Section: Remarks
        if (evalItem.remarks) {
            doc.setFillColor(240, 240, 240);
            doc.rect(margin, y - 5, contentWidth, 8, 'F');
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(14);
            doc.text('Remarks', margin, y);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            y += 15;
            
            const splitRemarks = doc.splitTextToSize(evalItem.remarks, contentWidth);
            doc.text(splitRemarks, margin, y);
            y += splitRemarks.length * 6 + 10;
        }
        
        // Footer
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, 270, pageWidth - margin, 270);
        doc.setFontSize(9);
        doc.setTextColor(128, 128, 128);
        doc.text('Generated by PBL Management System', pageWidth / 2, 280, { align: 'center' });
        doc.text(new Date().toLocaleString(), pageWidth / 2, 286, { align: 'center' });
        
        // Save PDF
        const fileName = `evaluation-report-${evalItem.groupId}.pdf`;
        doc.save(fileName);
        
        this.showToast('PDF report downloaded successfully', 'success');
    }

    loadNotifications() {
        const container = document.getElementById('notificationsCards');
        if (!container) return;

        let notifications = this.getFromLocalStorage('admin_notifications', []);
        const sourceFilter = document.getElementById('notifFilterSource')?.value || '';

        if (sourceFilter) notifications = notifications.filter(n => n.source === sourceFilter);

        if (notifications.length === 0) {
            container.innerHTML = '<p style="color: #888; text-align: center; padding: 30px;">No notifications found</p>';
            return;
        }

        const typeColors = { 'info': '#667eea', 'success': '#43e97b', 'warning': '#ff9800', 'error': '#f5576c' };

        const html = notifications.slice(0, 10).map(notif => `
            <div style="display: flex; gap: 15px; padding: 15px; border-bottom: 1px solid #eee; ${notif.read ? 'opacity: 0.7;' : 'background: #f8f9fa;'} border-radius: 8px; margin-bottom: 10px;">
                <div style="width: 45px; height: 45px; background: ${typeColors[notif.type] || '#667eea'}20; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: ${typeColors[notif.type] || '#667eea'}; font-size: 18px;">
                    <i class="fas ${notif.type === 'success' ? 'fa-check-circle' : notif.type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'}"></i>
                </div>
                <div style="flex: 1;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <h4 style="margin: 0 0 5px 0; font-size: 15px;">${notif.title}</h4>
                        <span style="font-size: 12px; color: #888;">${this.formatDate(notif.timestamp)}</span>
                    </div>
                    <p style="margin: 0 0 8px 0; font-size: 13px; color: #555;">${notif.message}</p>
                    <div style="display: flex; gap: 10px; align-items: center;">
                        <span class="badge badge-${notif.source}">${notif.source}</span>
                        <span style="font-size: 11px; color: #888;">To: ${notif.audience}</span>
                    </div>
                </div>
                <div>
                    <button class="btn btn-sm btn-secondary" onclick="adminDashboard.markNotificationRead('${notif.id}')">
                        <i class="fas ${notif.read ? 'fa-check' : 'fa-eye'}"></i>
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    markNotificationRead(notifId) {
        const notifications = this.getFromLocalStorage('admin_notifications', []);
        const index = notifications.findIndex(n => n.id === notifId);

        if (index !== -1) {
            notifications[index].read = !notifications[index].read;
            this.saveToLocalStorage('admin_notifications', notifications);
            this.loadNotifications();
        }
    }

    sendNotification() {
        const title = document.getElementById('notificationTitle').value;
        const type = document.getElementById('notificationType').value;
        const sendTo = document.getElementById('notificationSendTo').value;
        const priority = document.getElementById('notificationPriority')?.value || 'normal';
        const message = document.getElementById('notificationMessage').value;

        if (!title || !message) {
            this.showToast('Please fill all required fields', 'error');
            return;
        }

        const timestamp = new Date().toISOString();
        const notifId = 'NOTIF-' + Date.now();

        // Admin record
        const adminNotifications = this.getFromLocalStorage('admin_notifications', []);
        adminNotifications.unshift({
            id: notifId,
            title,
            type,
            priority,
            audience: sendTo,
            message,
            source: 'admin',
            targetDepartment: 'All',
            timestamp: timestamp,
            read: false
        });
        this.saveToLocalStorage('admin_notifications', adminNotifications);

        // Prepare notification object for distribution
        const notification = {
            id: notifId,
            title,
            message,
            type,
            priority,
            date: timestamp,
            read: false,
            source: 'admin'
        };

        // Send to Students
        if (sendTo === 'students' || sendTo === 'both') {
            const studentNotifications = this.getFromLocalStorage('notifications', []);
            studentNotifications.push(notification);
            this.saveToLocalStorage('notifications', studentNotifications);
        }

        // Send to Instructors
        if (sendTo === 'instructors' || sendTo === 'both') {
            const instructorNotifications = this.getFromLocalStorage('instructor_notifications', []);
            instructorNotifications.push(notification);
            this.saveToLocalStorage('instructor_notifications', instructorNotifications);
        }

        this.showToast(`Notification sent to ${sendTo}`, 'success');
        document.getElementById('notificationForm').reset();
        this.loadNotifications();
        this.loadDashboardData();
    }

    loadFeedback() {
        const container = document.getElementById('feedbackCards');
        if (!container) return;

        let feedback = this.getFromLocalStorage('admin_feedback', []);
        const typeFilter = document.getElementById('feedbackFilterType')?.value || '';
        const statusFilter = document.getElementById('feedbackFilterStatus')?.value || '';

        if (typeFilter) feedback = feedback.filter(f => f.type === typeFilter);
        if (statusFilter) feedback = feedback.filter(f => f.status === statusFilter);

        if (feedback.length === 0) {
            container.innerHTML = '<p style="color: #888; text-align: center; padding: 30px;">No feedback found</p>';
            return;
        }

        const typeColors = { 'Complaint': '#f5576c', 'Suggestion': '#43e97b' };
        const statusColors = { 'Noted': '#667eea', 'Accepted': '#43e97b', 'Rejected': '#f5576c' };

        const html = feedback.map(item => `
            <div style="background: white; border-radius: 12px; padding: 20px; margin-bottom: 15px; border: 1px solid #eee;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <div style="width: 40px; height: 40px; background: ${typeColors[item.type]}20; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: ${typeColors[item.type]};">
                            <i class="fas ${item.type === 'Complaint' ? 'fa-exclamation' : 'fa-lightbulb'}"></i>
                        </div>
                        <div>
                            <h4 style="margin: 0; font-size: 15px;">${item.studentName}</h4>
                            <p style="margin: 0; font-size: 12px; color: #888;">${item.studentId} | ${item.department}</p>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <span class="badge" style="background: ${statusColors[item.status]}; color: white;">${item.status}</span>
                        <p style="margin: 5px 0 0 0; font-size: 12px; color: #888;">${this.formatDate(item.submittedDate)}</p>
                    </div>
                </div>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <p style="margin: 0; font-size: 14px; color: #333;">${item.message}</p>
                </div>
                ${item.adminResponse ? `
                <div style="background: #e3f2fd; padding: 12px; border-radius: 8px; margin-bottom: 10px; border-left: 3px solid #667eea;">
                    <p style="margin: 0; font-size: 13px; color: #555;"><strong>Admin Response:</strong> ${item.adminResponse}</p>
                </div>
                ` : ''}
                <div style="text-align: right;">
                    <button class="btn btn-sm btn-primary" onclick="adminDashboard.openFeedbackModal('${item.id}')">
                        <i class="fas fa-reply"></i> Respond
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    openFeedbackModal(feedbackId) {
        const feedback = this.getFromLocalStorage('admin_feedback', []);
        const item = feedback.find(f => f.id === feedbackId);

        if (!item) {
            this.showToast('Feedback not found', 'error');
            return;
        }

        this.currentEditingFeedback = feedbackId;
        document.getElementById('feedbackId').value = feedbackId;
        document.getElementById('fbStudentName').textContent = item.studentName;
        document.getElementById('fbStudentId').textContent = item.studentId;
        document.getElementById('fbType').textContent = item.type;
        document.getElementById('fbMessage').textContent = item.message;
        document.getElementById('fbStatus').value = item.status;
        document.getElementById('fbResponse').value = item.adminResponse || '';

        document.getElementById('feedbackModal').style.display = 'flex';
    }

    saveFeedbackResponse() {
        const feedbackId = document.getElementById('feedbackId').value;
        const status = document.getElementById('fbStatus').value;
        const response = document.getElementById('fbResponse').value;

        const feedback = this.getFromLocalStorage('admin_feedback', []);
        const index = feedback.findIndex(f => f.id === feedbackId);

        if (index !== -1) {
            feedback[index].status = status;
            feedback[index].adminResponse = response;
            this.saveToLocalStorage('admin_feedback', feedback);

            this.showToast('Response submitted successfully', 'success');
            this.closeFeedbackModal();
            this.loadFeedback();
        }
    }

    closeFeedbackModal() {
        const modal = document.getElementById('feedbackModal');
        if (modal) modal.style.display = 'none';
        this.currentEditingFeedback = null;
    }

    closeEvaluationModal() {
        const modal = document.getElementById('evaluationModal');
        if (modal) modal.style.display = 'none';
        this.currentEvaluationId = null;
    }

    showModal(title, content, buttons = []) {
        const existing = document.getElementById('dynamicModal');
        if (existing) existing.remove();

        const buttonHtml = buttons.length > 0
            ? buttons.map(btn => `<button class="btn ${btn.class}" data-action="${btn.action}">${btn.text}</button>`).join('')
            : '<button class="btn btn-secondary" data-action="close">Close</button>';

        const modal = document.createElement('div');
        modal.id = 'dynamicModal';
        modal.className = 'modal';
        modal.style.cssText = 'display: flex; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; align-items: center; justify-content: center;';
        modal.innerHTML = `
            <div style="background: white; border-radius: 15px; width: 90%; max-width: 500px; max-height: 80vh; overflow-y: auto;">
                <div style="padding: 25px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                    <h3>${title}</h3>
                    <button data-action="close" style="background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                <div>${content}</div>
                <div style="padding: 20px; border-top: 1px solid #eee; display: flex; gap: 10px; justify-content: flex-end;">
                    ${buttonHtml}
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            const action = e.target.dataset.action;
            if (action === 'close') {
                this.closeModal();
            } else {
                const button = buttons.find(b => b.action === action);
                if (button && button.handler) button.handler();
            }
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal();
        });
    }

    closeModal() {
        const modal = document.getElementById('dynamicModal');
        if (modal) modal.remove();
    }

    showToast(message, type = 'info') {
        const existing = document.querySelector('.toast-notification');
        if (existing) existing.remove();

        const colors = {
            'success': '#43e97b',
            'error': '#f5576c',
            'warning': '#ff9800',
            'info': '#667eea'
        };

        const icons = {
            'success': 'fa-check-circle',
            'error': 'fa-times-circle',
            'warning': 'fa-exclamation-triangle',
            'info': 'fa-info-circle'
        };

        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        toast.innerHTML = `
            <i class="fas ${icons[type]}"></i>
            <span>${message}</span>
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

let adminDashboard;

document.addEventListener('DOMContentLoaded', () => {
    adminDashboard = new AdminDashboard();
});

function logout() {
    localStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
}

function showAddScheduleModal() { adminDashboard.showAddScheduleModal(); }
function closeScheduleModal() { adminDashboard.closeScheduleModal(); }
function refreshSchedules() { adminDashboard.refreshSchedules(); }
function closeEvaluationModal() { adminDashboard.closeEvaluationModal(); }
function rejectEvaluation() { adminDashboard.rejectEvaluation(); }
function closeFeedbackModal() { adminDashboard.closeFeedbackModal(); }
function closeInstructorModal() { adminDashboard.closeInstructorModal(); }

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);
