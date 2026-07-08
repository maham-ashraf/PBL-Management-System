/**
 * Student Panel - PBL Management System
 * Fully dynamic student dashboard with group management
 */

class StudentPanel {
    constructor() {
        this.session = null;
        this.student = null;
        this.group = null;
        this.selectedMembers = [];
        this.init();
    }

    init() {
        // Check session
        this.session = StudentData.getSession();
        if (!this.session) {
            window.location.href = 'student-login.html';
            return;
        }

        // Load student data
        this.student = StudentData.getStudent(this.session.studentId);
        if (!this.student) {
            StudentData.logout();
            window.location.href = 'student-login.html';
            return;
        }

        // Load group if exists
        if (this.student.groupId) {
            this.group = StudentData.getGroup(this.student.groupId);
        }

        this.setupUI();
        this.showDashboard();
    }

    setupUI() {
        // Update user info in UI
        document.getElementById('studentName').textContent = this.student.name;
        document.getElementById('studentId').textContent = this.student.id;
        document.getElementById('deptBadge').textContent = this.student.department;
        document.getElementById('userAvatar').textContent = this.student.name.charAt(0).toUpperCase();

        // Setup navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
            });
        });

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            StudentData.logout();
            window.location.href = 'student-login.html';
        });

        // Mobile menu toggle
        document.getElementById('menuToggle').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('active');
        });
    }

    showSection(section) {
        // Hide all sections
        document.querySelectorAll('.panel-section').forEach(s => s.classList.remove('active'));
        document.getElementById(`${section}-section`).classList.add('active');

        // Update nav active state
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Load section content
        switch(section) {
            case 'dashboard': this.showDashboard(); break;
            case 'students': this.showStudents(); break;
            case 'group': this.showGroup(); break;
            case 'submissions': this.showSubmissions(); break;
            case 'results': this.showResults(); break;
            case 'notifications': this.showNotifications(); break;
            case 'feedback': this.showFeedback(); break;
            case 'deadlines': this.showDeadlines(); break;
        }
    }

    showDashboard() {
        // Update progress
        const progress = this.group ? this.group.progress : 
                         (this.student.status === 'pending' ? 25 : 0);
        document.getElementById('progressFill').style.width = `${progress}%`;
        document.getElementById('progressText').textContent = `${progress}%`;

        // Update status card
        const statusCard = document.getElementById('statusCard');
        if (this.group) {
            if (this.group.status === 'approved') {
                statusCard.innerHTML = `
                    <div class="status-approved">
                        <i class="fas fa-check-circle"></i>
                        <h3>Group Approved</h3>
                        <p>Group ID: ${this.group.id}</p>
                        <p>Members: ${this.group.members.length}/3</p>
                    </div>
                `;
            } else {
                statusCard.innerHTML = `
                    <div class="status-pending">
                        <i class="fas fa-clock"></i>
                        <h3>Pending Approval</h3>
                        <p>Your group request is under review</p>
                    </div>
                `;
            }
        } else {
            statusCard.innerHTML = `
                <div class="status-available">
                    <i class="fas fa-user-plus"></i>
                    <h3>Not in Group</h3>
                    <p>Create or join a group from the Students section</p>
                    <button class="btn-primary" onclick="panel.showSection('students')">Find Members</button>
                </div>
            `;
        }

        // Load notifications preview
        this.loadNotificationsPreview();

        // Load deadlines preview
        this.loadDeadlinesPreview();

        // Load group info if exists
        if (this.group) {
            document.getElementById('groupInfoCard').style.display = 'block';
            document.getElementById('dashGroupId').textContent = this.group.id;
            document.getElementById('dashGroupName').textContent = this.group.name;
            document.getElementById('dashProjectTitle').textContent = this.group.projectTitle || 'Not set';
            document.getElementById('dashMemberCount').textContent = `${this.group.members.length} members`;
        } else {
            document.getElementById('groupInfoCard').style.display = 'none';
        }
    }

    showStudents() {
        const container = document.getElementById('studentsList');
        const deptStudents = StudentData.getStudentsByDepartment(this.student.department);
        
        // Get groups for status checking
        const groups = StudentData.getGroups();
        
        container.innerHTML = deptStudents.map(student => {
            const isCurrentUser = student.id === this.student.id;
            const group = student.groupId ? groups[student.groupId] : null;
            const isApproved = group && group.status === 'approved';
            const isPending = group && group.status === 'pending';
            
            let statusBadge = '';
            let actionBtn = '';
            
            if (isCurrentUser) {
                statusBadge = '<span class="badge badge-you">You</span>';
            } else if (isApproved) {
                statusBadge = '<span class="badge badge-grouped">In Group</span>';
            } else if (isPending) {
                statusBadge = '<span class="badge badge-pending">Pending</span>';
            } else {
                statusBadge = '<span class="badge badge-available">Available</span>';
                // Only show select button if current user doesn't have approved group
                if (!this.group || this.group.status !== 'approved') {
                    actionBtn = `<button class="btn-select" onclick="panel.selectMember('${student.id}')" ${this.student.status !== 'available' ? 'disabled' : ''}>Select</button>`;
                }
            }

            return `
                <div class="student-card ${isCurrentUser ? 'current-user' : ''} ${this.selectedMembers.includes(student.id) ? 'selected' : ''}">
                    <div class="student-avatar">${student.name.charAt(0)}</div>
                    <div class="student-info">
                        <h4>${student.name} ${statusBadge}</h4>
                        <p>${student.id}</p>
                    </div>
                    ${actionBtn}
                </div>
            `;
        }).join('');

        // Show create group button if members selected
        const createGroupBtn = document.getElementById('createGroupBtn');
        if (this.selectedMembers.length === 2 && this.student.status === 'available') {
            createGroupBtn.style.display = 'block';
            createGroupBtn.onclick = () => this.showCreateGroupForm();
        } else {
            createGroupBtn.style.display = 'none';
        }
    }

    selectMember(studentId) {
        if (this.selectedMembers.includes(studentId)) {
            this.selectedMembers = this.selectedMembers.filter(id => id !== studentId);
        } else if (this.selectedMembers.length < 2) {
            this.selectedMembers.push(studentId);
        }
        this.showStudents();
    }

    showCreateGroupForm() {
        const modal = document.getElementById('groupModal');
        const selectedStudents = this.selectedMembers.map(id => StudentData.getStudent(id));
        
        document.getElementById('selectedMembersList').innerHTML = `
            <div class="selected-member current">
                <span class="member-num">1</span>
                <span>${this.student.name} (You)</span>
                <span class="member-id">${this.student.id}</span>
            </div>
            ${selectedStudents.map((s, i) => `
                <div class="selected-member">
                    <span class="member-num">${i + 2}</span>
                    <span>${s.name}</span>
                    <span class="member-id">${s.id}</span>
                </div>
            `).join('')}
        `;

        // Pre-fill emails and CGPA
        document.getElementById('member1Email').value = this.student.email;
        document.getElementById('member1Cgpa').value = this.student.cgpa;
        
        selectedStudents.forEach((s, i) => {
            document.getElementById(`member${i + 2}Email`).value = s.email;
            document.getElementById(`member${i + 2}Cgpa`).value = s.cgpa;
        });

        modal.style.display = 'block';
    }

    submitGroup() {
        const projectTitle = document.getElementById('projectTitle').value;
        const projectDesc = document.getElementById('projectDesc').value;

        if (!projectTitle) {
            alert('Please enter a project title');
            return;
        }

        const members = [this.student.id, ...this.selectedMembers];
        
        const groupId = StudentData.createGroup({
            department: this.student.department,
            members: members,
            name: `${this.student.department} Group`,
            projectTitle: projectTitle,
            projectDescription: projectDesc
        });

        // Refresh data
        this.student = StudentData.getStudent(this.student.id);
        this.group = StudentData.getGroup(groupId);
        this.selectedMembers = [];

        // Close modal and refresh
        document.getElementById('groupModal').style.display = 'none';
        alert('Group created successfully! Waiting for instructor approval.');
        this.showSection('group');
    }

    showGroup() {
        const container = document.getElementById('groupDetails');
        
        if (!this.group) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <h3>No Group Yet</h3>
                    <p>You are not part of any group. Go to the Students section to create one.</p>
                    <button class="btn-primary" onclick="panel.showSection('students')">Find Members</button>
                </div>
            `;
            return;
        }

        const submissions = StudentData.getSubmissions(this.group.id);
        const members = this.group.members.map(id => StudentData.getStudent(id));

        container.innerHTML = `
            <div class="group-header">
                <div class="group-info">
                    <h2>${this.group.name}</h2>
                    <span class="group-status ${this.group.status}">${this.group.status.toUpperCase()}</span>
                    <p class="group-id">${this.group.id}</p>
                </div>
                <div class="group-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${this.group.progress}%"></div>
                    </div>
                    <span>${this.group.progress}% Complete</span>
                </div>
            </div>

            <div class="group-project">
                <h3><i class="fas fa-project-diagram"></i> Project Details</h3>
                <p><strong>Title:</strong> ${this.group.projectTitle || 'Not set'}</p>
                <p><strong>Description:</strong> ${this.group.projectDescription || 'Not set'}</p>
            </div>

            <div class="group-members">
                <h3><i class="fas fa-users"></i> Group Members (${members.length}/3)</h3>
                <div class="members-grid">
                    ${members.map(m => `
                        <div class="member-card">
                            <div class="member-avatar">${m.name.charAt(0)}</div>
                            <div class="member-info">
                                <h4>${m.name} ${m.id === this.student.id ? '(You)' : ''}</h4>
                                <p>${m.id}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="group-submissions">
                <h3><i class="fas fa-file-alt"></i> Submissions</h3>
                <div class="submissions-list">
                    <div class="submission-item ${submissions.proposal.status}">
                        <div class="submission-info">
                            <h4>Project Proposal</h4>
                            <span class="status-badge">${submissions.proposal.status}</span>
                        </div>
                        ${submissions.proposal.status === 'pending' && this.group.status === 'approved' ? 
                            `<button class="btn-primary" onclick="panel.showSubmitModal('proposal')">Submit</button>` : 
                            `<span class="submission-meta">${submissions.proposal.submittedAt ? new Date(submissions.proposal.submittedAt).toLocaleDateString() : ''}</span>`
                        }
                    </div>
                    <div class="submission-item ${submissions.midEvaluation.status}">
                        <div class="submission-info">
                            <h4>Mid Evaluation</h4>
                            <span class="status-badge">${submissions.midEvaluation.status}</span>
                        </div>
                        ${submissions.midEvaluation.status === 'pending' && submissions.proposal.status === 'submitted' ? 
                            `<button class="btn-primary" onclick="panel.showSubmitModal('midEvaluation')">Submit</button>` : 
                            `<span class="submission-meta">${submissions.midEvaluation.marks ? `Marks: ${submissions.midEvaluation.marks}` : ''}</span>`
                        }
                    </div>
                    <div class="submission-item ${submissions.final.status}">
                        <div class="submission-info">
                            <h4>Final Submission</h4>
                            <span class="status-badge">${submissions.final.status}</span>
                        </div>
                        ${submissions.final.status === 'pending' && submissions.midEvaluation.status === 'reviewed' ? 
                            `<button class="btn-primary" onclick="panel.showSubmitModal('final')">Submit</button>` : 
                            `<span class="submission-meta">${submissions.final.marks ? `Marks: ${submissions.final.marks}` : ''}</span>`
                        }
                    </div>
                </div>
            </div>
        `;
    }

    showSubmitModal(stage) {
        document.getElementById('submitStage').value = stage;
        document.getElementById('submitModal').style.display = 'block';
    }

    submitDocument() {
        const stage = document.getElementById('submitStage').value;
        const fileName = document.getElementById('documentFile').value.split('\\').pop() || 'document.pdf';

        StudentData.submitDocument(this.group.id, stage, {
            submittedBy: this.student.id,
            fileName: fileName
        });

        // Refresh
        this.group = StudentData.getGroup(this.group.id);
        document.getElementById('submitModal').style.display = 'none';
        alert('Document submitted successfully!');
        this.showGroup();
    }

    showSubmissions() {
        if (!this.group) {
            document.getElementById('submissionsList').innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-alt"></i>
                    <h3>No Submissions</h3>
                    <p>Join a group to view and manage submissions.</p>
                </div>
            `;
            return;
        }

        const submissions = StudentData.getSubmissions(this.group.id);
        
        document.getElementById('submissionsList').innerHTML = `
            <div class="submissions-detailed">
                <div class="submission-card ${submissions.proposal.status}">
                    <div class="submission-header">
                        <h3>Project Proposal</h3>
                        <span class="status-badge ${submissions.proposal.status}">${submissions.proposal.status}</span>
                    </div>
                    <div class="submission-body">
                        ${submissions.proposal.submittedAt ? `
                            <p><strong>Submitted:</strong> ${new Date(submissions.proposal.submittedAt).toLocaleString()}</p>
                            <p><strong>By:</strong> ${StudentData.getStudent(submissions.proposal.submittedBy)?.name || 'Unknown'}</p>
                            <p><strong>File:</strong> ${submissions.proposal.fileName}</p>
                            ${submissions.proposal.remarks ? `<p class="remarks"><strong>Remarks:</strong> ${submissions.proposal.remarks}</p>` : ''}
                        ` : '<p>Not submitted yet</p>'}
                    </div>
                </div>

                <div class="submission-card ${submissions.midEvaluation.status}">
                    <div class="submission-header">
                        <h3>Mid Evaluation</h3>
                        <span class="status-badge ${submissions.midEvaluation.status}">${submissions.midEvaluation.status}</span>
                    </div>
                    <div class="submission-body">
                        ${submissions.midEvaluation.submittedAt ? `
                            <p><strong>Submitted:</strong> ${new Date(submissions.midEvaluation.submittedAt).toLocaleString()}</p>
                            <p><strong>By:</strong> ${StudentData.getStudent(submissions.midEvaluation.submittedBy)?.name || 'Unknown'}</p>
                            <p><strong>File:</strong> ${submissions.midEvaluation.fileName}</p>
                            ${submissions.midEvaluation.marks ? `<p class="marks"><strong>Marks:</strong> ${submissions.midEvaluation.marks}/100</p>` : ''}
                            ${submissions.midEvaluation.remarks ? `<p class="remarks"><strong>Remarks:</strong> ${submissions.midEvaluation.remarks}</p>` : ''}
                        ` : '<p>Not submitted yet</p>'}
                    </div>
                </div>

                <div class="submission-card ${submissions.final.status}">
                    <div class="submission-header">
                        <h3>Final Submission</h3>
                        <span class="status-badge ${submissions.final.status}">${submissions.final.status}</span>
                    </div>
                    <div class="submission-body">
                        ${submissions.final.submittedAt ? `
                            <p><strong>Submitted:</strong> ${new Date(submissions.final.submittedAt).toLocaleString()}</p>
                            <p><strong>By:</strong> ${StudentData.getStudent(submissions.final.submittedBy)?.name || 'Unknown'}</p>
                            <p><strong>File:</strong> ${submissions.final.fileName}</p>
                            ${submissions.final.marks ? `<p class="marks"><strong>Marks:</strong> ${submissions.final.marks}/100</p>` : ''}
                            ${submissions.final.remarks ? `<p class="remarks"><strong>Remarks:</strong> ${submissions.final.remarks}</p>` : ''}
                        ` : '<p>Not submitted yet</p>'}
                    </div>
                </div>
            </div>
        `;
    }

    showResults() {
        if (!this.group || !this.group.id) {
            document.getElementById('resultsContainer').innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-trophy"></i>
                    <h3>No Results Available</h3>
                    <p>Results will appear after final evaluation.</p>
                </div>
            `;
            return;
        }

        const results = StudentData.getResults(this.group.id);
        
        if (!results) {
            document.getElementById('resultsContainer').innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-trophy"></i>
                    <h3>Results Pending</h3>
                    <p>Your results are being evaluated. Check back soon.</p>
                </div>
            `;
            return;
        }

        document.getElementById('resultsContainer').innerHTML = `
            <div class="results-card">
                <div class="results-header">
                    <div class="grade-badge">${results.grade}</div>
                    <h2>Final Results</h2>
                    <p>Group: ${this.group.id}</p>
                </div>
                
                <div class="results-body">
                    <div class="total-marks">
                        <span class="marks-value">${results.totalMarks}</span>
                        <span class="marks-label">Total Marks (out of 100)</span>
                    </div>
                    
                    <div class="marks-breakdown">
                        <h4>Marks Breakdown</h4>
                        <div class="breakdown-grid">
                            <div class="breakdown-item">
                                <span>Proposal</span>
                                <span>${results.breakdown.proposal}</span>
                            </div>
                            <div class="breakdown-item">
                                <span>Mid Evaluation</span>
                                <span>${results.breakdown.midEvaluation}</span>
                            </div>
                            <div class="breakdown-item">
                                <span>Final Report</span>
                                <span>${results.breakdown.final}</span>
                            </div>
                            <div class="breakdown-item">
                                <span>Presentation</span>
                                <span>${results.breakdown.presentation}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="instructor-remarks">
                        <h4><i class="fas fa-comment-alt"></i> Instructor Remarks</h4>
                        <p>${results.remarks}</p>
                        <small>Evaluated by: ${results.instructorName} on ${new Date(results.evaluatedAt).toLocaleDateString()}</small>
                    </div>
                </div>
                
                <div class="results-footer">
                    <button class="btn-primary" onclick="panel.downloadResult()">
                        <i class="fas fa-download"></i> Download Result Card
                    </button>
                </div>
            </div>
        `;
    }

    downloadResult() {
        const results = StudentData.getResults(this.group.id);
        const content = `
PBL MANAGEMENT SYSTEM - RESULT CARD
=====================================

Group ID: ${this.group.id}
Group Name: ${this.group.name}
Department: ${this.student.department}

FINAL RESULTS
-------------------------------------
Total Marks: ${results.totalMarks}/100
Grade: ${results.grade}

Breakdown:
- Proposal: ${results.breakdown.proposal}
- Mid Evaluation: ${results.breakdown.midEvaluation}
- Final Report: ${results.breakdown.final}
- Presentation: ${results.breakdown.presentation}

Instructor Remarks:
${results.remarks}

Evaluated by: ${results.instructorName}
Date: ${new Date(results.evaluatedAt).toLocaleDateString()}

=====================================
Generated on: ${new Date().toLocaleString()}
        `;
        
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Result_${this.group.id}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }

    showNotifications() {
        // Get notifications for this student (based on department and group)
        const allNotifications = [
            { title: 'Welcome to PBL System', message: 'Your student account is now active.', type: 'info', date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
            { title: 'Group Formation Open', message: 'You can now create or join project groups.', type: 'info', date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000) },
            { title: 'Proposal Deadline Reminder', message: 'Submit your project proposal before the deadline.', type: 'warning', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) }
        ];

        if (this.group) {
            if (this.group.status === 'approved') {
                allNotifications.push({
                    title: 'Group Approved!',
                    message: `Your group ${this.group.id} has been approved.`,
                    type: 'success',
                    date: new Date(this.group.approvedAt)
                });
            } else if (this.group.status === 'pending') {
                allNotifications.push({
                    title: 'Group Request Pending',
                    message: 'Your group request is under review.',
                    type: 'info',
                    date: new Date(this.group.createdAt)
                });
            }

            const submissions = StudentData.getSubmissions(this.group.id);
            if (submissions.proposal.status === 'submitted') {
                allNotifications.push({
                    title: 'Proposal Submitted',
                    message: 'Your project proposal has been submitted.',
                    type: 'success',
                    date: new Date(submissions.proposal.submittedAt)
                });
            }
            if (submissions.midEvaluation.status === 'reviewed') {
                allNotifications.push({
                    title: 'Mid Evaluation Complete',
                    message: `Marks: ${submissions.midEvaluation.marks}/100`,
                    type: 'success',
                    date: new Date(submissions.midEvaluation.submittedAt)
                });
            }
        }

        // Sort by date (newest first)
        allNotifications.sort((a, b) => b.date - a.date);

        document.getElementById('notificationsList').innerHTML = allNotifications.map(n => `
            <div class="notification-item ${n.type}">
                <div class="notification-icon">
                    <i class="fas fa-${n.type === 'success' ? 'check-circle' : n.type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
                </div>
                <div class="notification-content">
                    <h4>${n.title}</h4>
                    <p>${n.message}</p>
                    <small>${n.date.toLocaleDateString()}</small>
                </div>
            </div>
        `).join('');
    }

    loadNotificationsPreview() {
        const count = 3; // Preview count
        document.getElementById('notificationsPreview').innerHTML = `
            <div class="preview-header">
                <h3>Recent Notifications</h3>
                <a href="#" onclick="panel.showSection('notifications')">View All</a>
            </div>
            <div class="preview-list">
                <div class="preview-item">
                    <i class="fas fa-info-circle"></i>
                    <span>Welcome to PBL System</span>
                </div>
                <div class="preview-item">
                    <i class="fas fa-users"></i>
                    <span>Group formation is now open</span>
                </div>
                ${this.group ? `
                <div class="preview-item">
                    <i class="fas fa-check-circle"></i>
                    <span>Group ${this.group.status === 'approved' ? 'approved' : 'request pending'}</span>
                </div>
                ` : ''}
            </div>
        `;
    }

    showFeedback() {
        const deptFeedback = StudentData.getFeedbackByDepartment(this.student.department);
        
        document.getElementById('feedbackList').innerHTML = deptFeedback.map(f => `
            <div class="feedback-item ${f.type}">
                <div class="feedback-header">
                    <span class="feedback-type">${f.type.toUpperCase()}</span>
                    <span class="feedback-status ${f.status}">${f.status}</span>
                </div>
                <h4>${f.subject}</h4>
                <p>${f.message}</p>
                ${f.response ? `<div class="feedback-response"><strong>Response:</strong> ${f.response}</div>` : ''}
                <small>Submitted by: ${f.submittedBy} on ${new Date(f.submittedAt).toLocaleDateString()}</small>
            </div>
        `).join('');
    }

    submitFeedback() {
        const type = document.getElementById('feedbackType').value;
        const subject = document.getElementById('feedbackSubject').value;
        const message = document.getElementById('feedbackMessage').value;

        if (!subject || !message) {
            alert('Please fill in all fields');
            return;
        }

        StudentData.submitFeedback({
            type: type,
            subject: subject,
            message: message,
            submittedBy: this.student.id,
            department: this.student.department
        });

        alert('Feedback submitted successfully!');
        document.getElementById('feedbackForm').reset();
        this.showFeedback();
    }

    showDeadlines() {
        const deadlines = StudentData.getDeadlines();
        const now = new Date();

        document.getElementById('deadlinesList').innerHTML = Object.entries(deadlines).map(([key, deadline]) => {
            const deadlineDate = new Date(deadline.deadline);
            const timeRemaining = StudentData.getTimeRemaining(deadline.deadline);
            const isUrgent = timeRemaining.days <= deadline.warningDays;
            const isOverdue = timeRemaining.total < 0;

            return `
                <div class="deadline-card ${isOverdue ? 'overdue' : isUrgent ? 'urgent' : ''}">
                    <div class="deadline-info">
                        <h4>${deadline.title}</h4>
                        <p>${deadline.description}</p>
                        <span class="deadline-date">
                            <i class="fas fa-calendar-alt"></i>
                            ${deadlineDate.toLocaleDateString()} ${deadlineDate.toLocaleTimeString()}
                        </span>
                    </div>
                    <div class="deadline-countdown">
                        ${isOverdue ? 
                            '<span class="overdue-text">OVERDUE</span>' :
                            `
                            <div class="countdown">
                                <span class="count-number">${timeRemaining.days}</span>
                                <span class="count-label">days</span>
                            </div>
                            <div class="countdown-time">
                                ${String(timeRemaining.hours).padStart(2, '0')}:${String(timeRemaining.minutes).padStart(2, '0')}
                            </div>
                            `
                        }
                    </div>
                </div>
            `;
        }).join('');
    }

    loadDeadlinesPreview() {
        const deadlines = StudentData.getDeadlines();
        const firstDeadline = Object.values(deadlines)[0];
        if (firstDeadline) {
            const timeRemaining = StudentData.getTimeRemaining(firstDeadline.deadline);
            document.getElementById('deadlinesPreview').innerHTML = `
                <div class="preview-header">
                    <h3>Upcoming Deadline</h3>
                    <a href="#" onclick="panel.showSection('deadlines')">View All</a>
                </div>
                <div class="deadline-preview-card">
                    <h4>${firstDeadline.title}</h4>
                    <div class="deadline-countdown-small">
                        <span class="count-number">${timeRemaining.days}</span>
                        <span>days remaining</span>
                    </div>
                </div>
            `;
        }
    }

    startCountdowns() {
        setInterval(() => {
            if (document.getElementById('deadlines-section').classList.contains('active')) {
                this.showDeadlines();
            }
        }, 60000); // Update every minute
    }
}

// Initialize panel when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.panel = new StudentPanel();
});
