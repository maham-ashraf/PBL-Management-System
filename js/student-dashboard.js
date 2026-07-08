// Student Dashboard JavaScript
class StudentDashboard {
    constructor() {
        this.currentUser = null;
        this.userGroup = null;
        this.init();
    }

    init() {
        // Check authentication
        if (!isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }

        this.currentUser = getCurrentUser();
        if (!this.currentUser || this.currentUser.role !== 'student') {
            window.location.href = 'login.html';
            return;
        }

        this.setupEventListeners();
        this.loadUserData();
        this.findUserGroup();
        this.loadDashboardData();
        this.showSection('dashboard');
    }

    setupEventListeners() {
        // Navigation
        const navLinks = document.querySelectorAll('.nav-link[data-section]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
                
                // Update active state
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });

        // Feedback form
        const feedbackForm = document.getElementById('feedbackForm');
        if (feedbackForm) {
            feedbackForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitFeedback();
            });
        }
    }

    loadUserData() {
        document.getElementById('userName').textContent = this.currentUser.name;
        document.getElementById('userAvatar').textContent = this.currentUser.name.charAt(0).toUpperCase();
    }

    findUserGroup() {
        const groups = getFromLocalStorage('groups', []);
        this.userGroup = groups.find(g => 
            g.members && g.members.includes(this.currentUser.email)
        );
    }

    showSection(sectionName) {
        // Hide all sections
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            section.style.display = 'none';
        });

        // Show selected section
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.style.display = 'block';
        }

        // Load section-specific data
        switch(sectionName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'groups':
                this.loadGroupManagement();
                break;
            case 'submissions':
                this.loadSubmissions();
                break;
            case 'notifications':
                this.loadNotifications();
                break;
            case 'results':
                this.loadResults();
                break;
            case 'feedback':
                this.loadFeedbackHistory();
                break;
            case 'deadlines':
                this.loadDeadlines();
                break;
        }
    }

    loadDashboardData() {
        this.updateGroupInfo();
        this.updateProgressTracker();
        this.updateStats();
    }

    updateGroupInfo() {
        const groupInfoDiv = document.getElementById('groupInfo');
        
        if (!this.userGroup) {
            groupInfoDiv.innerHTML = `
                <div class="no-group">
                    <i class="fas fa-users-slash"></i>
                    <h4>You are not in any group yet</h4>
                    <p>Go to Group Management to create or join a group</p>
                    <button class="btn btn-primary" onclick="studentDashboard.showSection('groups')">
                        Create/Join Group
                    </button>
                </div>
            `;
            return;
        }

        const membersList = this.userGroup.members ? this.userGroup.members.join(', ') : 'No members';
        groupInfoDiv.innerHTML = `
            <div class="group-details">
                <div class="detail-row">
                    <strong>Group ID:</strong> ${this.userGroup.id}
                </div>
                <div class="detail-row">
                    <strong>Group Name:</strong> ${this.userGroup.name}
                </div>
                <div class="detail-row">
                    <strong>Status:</strong> <span class="badge badge-${this.userGroup.status}">${this.userGroup.status}</span>
                </div>
                <div class="detail-row">
                    <strong>Members:</strong> ${membersList}
                </div>
                ${this.userGroup.instructor ? `
                    <div class="detail-row">
                        <strong>Instructor:</strong> ${this.userGroup.instructor}
                    </div>
                ` : ''}
                <div class="detail-row">
                    <strong>Created Date:</strong> ${formatDate(this.userGroup.createdAt)}
                </div>
            </div>
        `;
    }

    updateProgressTracker() {
        if (!this.userGroup) {
            // Reset all progress
            document.getElementById('progress-group').style.width = '0%';
            document.getElementById('progress-proposal').style.width = '0%';
            document.getElementById('progress-mid').style.width = '0%';
            document.getElementById('progress-final').style.width = '0%';
            document.getElementById('overallProgress').textContent = '0%';
            document.getElementById('overallProgressBar').style.width = '0%';
            return;
        }

        const submissions = getFromLocalStorage('submissions', []);
        const groupSubmissions = submissions.filter(s => s.groupId === this.userGroup.id);

        let progress = {
            group: this.userGroup.status === 'approved' ? 100 : 0,
            proposal: 0,
            mid: 0,
            final: 0
        };

        // Check each stage
        const proposal = groupSubmissions.find(s => s.type === 'proposal');
        if (proposal) {
            progress.proposal = (proposal.status === 'approved' || proposal.status === 'under review') ? 50 : 0;
            if (proposal.status === 'approved') progress.proposal = 100;
        }

        const midEval = groupSubmissions.find(s => s.type === 'mid-evaluation');
        if (midEval) {
            progress.mid = (midEval.status === 'reviewed' || midEval.status === 'pending') ? 50 : 0;
            if (midEval.status === 'reviewed') progress.mid = 100;
        }

        const finalEval = groupSubmissions.find(s => s.type === 'final-result');
        if (finalEval) {
            progress.final = finalEval.status === 'completed' ? 100 : 50;
        }

        // Update progress bars
        document.getElementById('progress-group').style.width = `${progress.group}%`;
        document.getElementById('progress-proposal').style.width = `${progress.proposal}%`;
        document.getElementById('progress-mid').style.width = `${progress.mid}%`;
        document.getElementById('progress-final').style.width = `${progress.final}%`;

        // Calculate overall progress
        const overallProgress = Math.round((progress.group + progress.proposal + progress.mid + progress.final) / 4);
        document.getElementById('overallProgress').textContent = `${overallProgress}%`;
        document.getElementById('overallProgressBar').style.width = `${overallProgress}%`;

        // Update stage classes
        const stages = ['group', 'proposal', 'mid', 'final'];
        stages.forEach(stage => {
            const stageElement = document.getElementById(`stage-${stage}`);
            if (stageElement) {
                stageElement.classList.remove('completed', 'in-progress');
                if (progress[stage] === 100) {
                    stageElement.classList.add('completed');
                } else if (progress[stage] > 0) {
                    stageElement.classList.add('in-progress');
                }
            }
        });
    }

    updateStats() {
        const submissions = getFromLocalStorage('submissions', []);
        const notifications = getFromLocalStorage('notifications', []);
        
        let userSubmissions = [];
        let pendingReviews = 0;
        let unreadNotifications = 0;

        if (this.userGroup) {
            userSubmissions = submissions.filter(s => s.groupId === this.userGroup.id);
            pendingReviews = userSubmissions.filter(s => s.status === 'pending' || s.status === 'under review').length;
        }

        // Count unread notifications
        unreadNotifications = notifications.filter(n => 
            (n.audience === 'students' || (n.targetGroup && this.userGroup && n.targetGroup === this.userGroup.id)) &&
            (!n.readBy || !n.readBy.includes(this.currentUser.id))
        ).length;

        document.getElementById('currentStatus').textContent = 
            this.userGroup ? (this.userGroup.status === 'approved' ? 'Active' : this.userGroup.status) : 'No Group';
        document.getElementById('submissionCount').textContent = userSubmissions.length;
        document.getElementById('pendingReviews').textContent = pendingReviews;
        document.getElementById('notificationCount').textContent = unreadNotifications;
    }

    loadGroupManagement() {
        const groupDiv = document.getElementById('groupManagement');
        
        if (this.userGroup) {
            // Show group info and leave option
            groupDiv.innerHTML = `
                <div class="current-group">
                    <h4>Your Current Group</h4>
                    <div class="group-card">
                        <h5>${this.userGroup.name} (${this.userGroup.id})</h5>
                        <p><strong>Status:</strong> <span class="badge badge-${this.userGroup.status}">${this.userGroup.status}</span></p>
                        <p><strong>Members:</strong> ${this.userGroup.members ? this.userGroup.members.join(', ') : 'No members'}</p>
                        ${this.userGroup.instructor ? `<p><strong>Instructor:</strong> ${this.userGroup.instructor}</p>` : ''}
                        ${this.userGroup.status === 'pending' ? `
                            <div class="alert alert-info">
                                <i class="fas fa-info-circle"></i>
                                Your group is waiting for instructor approval
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        } else {
            // Show create/join group form
            groupDiv.innerHTML = `
                <div class="create-group">
                    <h4>Create New Group</h4>
                    <form id="createGroupForm" class="form-grid">
                        <div class="form-group">
                            <label for="groupName">Group Name</label>
                            <input type="text" id="groupName" placeholder="Enter group name" required>
                        </div>
                        <div class="form-group">
                            <label for="member1">Member 1 Email</label>
                            <input type="email" id="member1" placeholder="Email of member 1" required>
                        </div>
                        <div class="form-group">
                            <label for="member2">Member 2 Email (Optional)</label>
                            <input type="email" id="member2" placeholder="Email of member 2">
                        </div>
                        <div class="form-group">
                            <label for="member3">Member 3 Email (Optional)</label>
                            <input type="email" id="member3" placeholder="Email of member 3">
                        </div>
                        <div class="form-group" style="grid-column: 1 / -1;">
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-plus"></i> Create Group
                            </button>
                        </div>
                    </form>
                </div>
            `;

            // Add form listener
            document.getElementById('createGroupForm').addEventListener('submit', (e) => {
                e.preventDefault();
                this.createGroup();
            });
        }
    }

    createGroup() {
        const groupName = document.getElementById('groupName').value;
        const member1 = document.getElementById('member1').value;
        const member2 = document.getElementById('member2').value;
        const member3 = document.getElementById('member3').value;

        // Validate members
        const members = [this.currentUser.email, member1];
        if (member2) members.push(member2);
        if (member3) members.push(member3);

        // Check for duplicates
        const uniqueMembers = [...new Set(members)];
        if (uniqueMembers.length !== members.length) {
            showNotification('Duplicate email addresses found', 'error');
            return;
        }

        // Check max 3 members
        if (members.length > 3) {
            showNotification('Maximum 3 members allowed per group', 'error');
            return;
        }

        // Check if any member is already in a group
        const groups = getFromLocalStorage('groups', []);
        const existingGroup = groups.find(g => 
            g.members && g.members.some(member => members.includes(member))
        );

        if (existingGroup) {
            showNotification('One or more members are already in a group', 'error');
            return;
        }

        const group = {
            id: 'GRP' + Date.now(),
            name: groupName,
            members: members,
            status: 'pending',
            createdBy: this.currentUser.email,
            createdAt: new Date().toISOString()
        };

        groups.push(group);
        saveToLocalStorage('groups', groups);

        showNotification('Group created successfully! Waiting for instructor approval.', 'success');
        this.findUserGroup();
        this.loadGroupManagement();
        this.loadDashboardData();
    }

    loadSubmissions() {
        if (!this.userGroup) {
            document.getElementById('submissionForm').innerHTML = `
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    You need to be in an approved group to submit work
                </div>
            `;
            document.getElementById('submissionsTableBody').innerHTML = 
                '<tr><td colspan="6">No submissions available</td></tr>';
            return;
        }

        // Load submission forms
        this.loadSubmissionForms();

        // Load submission history
        const submissions = getFromLocalStorage('submissions', []);
        const groupSubmissions = submissions.filter(s => s.groupId === this.userGroup.id);
        const tbody = document.getElementById('submissionsTableBody');

        if (groupSubmissions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">No submissions yet</td></tr>';
            return;
        }

        const submissionHtml = groupSubmissions.map(submission => `
            <tr>
                <td>${submission.type}</td>
                <td>${submission.title || 'Untitled'}</td>
                <td>${formatDate(submission.submittedDate)}</td>
                <td><span class="badge badge-${submission.status}">${submission.status}</span></td>
                <td>${submission.remarks || 'No remarks'}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="studentDashboard.viewSubmission('${submission.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            </tr>
        `).join('');

        tbody.innerHTML = submissionHtml;
    }

    loadSubmissionForms() {
        const submissions = getFromLocalStorage('submissions', []);
        const groupSubmissions = submissions.filter(s => s.groupId === this.userGroup.id);

        let formsHtml = '';

        // Proposal form
        const proposal = groupSubmissions.find(s => s.type === 'proposal');
        if (!proposal || proposal.status === 'rejected') {
            formsHtml += `
                <div class="submission-form">
                    <h4>Submit Proposal</h4>
                    <form class="proposal-form form-grid">
                        <div class="form-group">
                            <label for="proposalTitle">Project Title</label>
                            <input type="text" id="proposalTitle" required>
                        </div>
                        <div class="form-group" style="grid-column: 1 / -1;">
                            <label for="proposalDescription">Description</label>
                            <textarea id="proposalDescription" rows="5" required></textarea>
                        </div>
                        <div class="form-group" style="grid-column: 1 / -1;">
                            <button type="button" class="btn btn-primary" onclick="studentDashboard.submitProposal()">
                                <i class="fas fa-upload"></i> Submit Proposal
                            </button>
                        </div>
                    </form>
                </div>
            `;
        }

        // Mid evaluation form
        const midEval = groupSubmissions.find(s => s.type === 'mid-evaluation');
        const proposalApproved = proposal && proposal.status === 'approved';
        if (!midEval && proposalApproved) {
            formsHtml += `
                <div class="submission-form">
                    <h4>Submit Mid Evaluation</h4>
                    <form class="mid-form form-grid">
                        <div class="form-group">
                            <label for="midTitle">Report Title</label>
                            <input type="text" id="midTitle" required>
                        </div>
                        <div class="form-group" style="grid-column: 1 / -1;">
                            <label for="midDescription">Progress Report</label>
                            <textarea id="midDescription" rows="5" required></textarea>
                        </div>
                        <div class="form-group" style="grid-column: 1 / -1;">
                            <button type="button" class="btn btn-primary" onclick="studentDashboard.submitMidEvaluation()">
                                <i class="fas fa-upload"></i> Submit Mid Evaluation
                            </button>
                        </div>
                    </form>
                </div>
            `;
        }

        // Final evaluation form
        const finalEval = groupSubmissions.find(s => s.type === 'final-evaluation');
        const midApproved = midEval && midEval.status === 'approved';
        if (!finalEval && midApproved) {
            formsHtml += `
                <div class="submission-form">
                    <h4>Submit Final Evaluation</h4>
                    <form class="final-form form-grid">
                        <div class="form-group">
                            <label for="finalTitle">Final Report Title</label>
                            <input type="text" id="finalTitle" required>
                        </div>
                        <div class="form-group" style="grid-column: 1 / -1;">
                            <label for="finalDescription">Final Report</label>
                            <textarea id="finalDescription" rows="5" required></textarea>
                        </div>
                        <div class="form-group" style="grid-column: 1 / -1;">
                            <button type="button" class="btn btn-primary" onclick="studentDashboard.submitFinalEvaluation()">
                                <i class="fas fa-upload"></i> Submit Final Evaluation
                            </button>
                        </div>
                    </form>
                </div>
            `;
        }

        document.getElementById('submissionForm').innerHTML = formsHtml || 
            '<p>No submissions available at this time</p>';
    }

    submitProposal() {
        const title = document.getElementById('proposalTitle').value;
        const description = document.getElementById('proposalDescription').value;

        const submission = {
            id: generateId(),
            groupId: this.userGroup.id,
            type: 'proposal',
            title,
            description,
            status: 'pending',
            submittedBy: this.currentUser.email,
            submittedDate: new Date().toISOString()
        };

        const submissions = getFromLocalStorage('submissions', []);
        submissions.push(submission);
        saveToLocalStorage('submissions', submissions);

        showNotification('Proposal submitted successfully!', 'success');
        this.loadSubmissions();
        this.loadDashboardData();
    }

    submitMidEvaluation() {
        const title = document.getElementById('midTitle').value;
        const description = document.getElementById('midDescription').value;

        const submission = {
            id: generateId(),
            groupId: this.userGroup.id,
            type: 'mid-evaluation',
            title,
            description,
            status: 'pending',
            submittedBy: this.currentUser.email,
            submittedDate: new Date().toISOString()
        };

        const submissions = getFromLocalStorage('submissions', []);
        submissions.push(submission);
        saveToLocalStorage('submissions', submissions);

        showNotification('Mid evaluation submitted successfully!', 'success');
        this.loadSubmissions();
        this.loadDashboardData();
    }

    submitFinalEvaluation() {
        const title = document.getElementById('finalTitle').value;
        const description = document.getElementById('finalDescription').value;

        const submission = {
            id: generateId(),
            groupId: this.userGroup.id,
            type: 'final-evaluation',
            title,
            description,
            status: 'pending',
            submittedBy: this.currentUser.email,
            submittedDate: new Date().toISOString()
        };

        const submissions = getFromLocalStorage('submissions', []);
        submissions.push(submission);
        saveToLocalStorage('submissions', submissions);

        showNotification('Final evaluation submitted successfully!', 'success');
        this.loadSubmissions();
        this.loadDashboardData();
    }

    loadNotifications() {
        const notifications = getFromLocalStorage('notifications', []);
        
        // Admin notifications
        const adminNotifs = notifications.filter(n => 
            n.sentBy && (n.sentBy.includes('Admin') || n.audience === 'all' || n.audience === 'students')
        );
        this.renderNotifications('adminNotificationsList', adminNotifs);

        // Instructor notifications
        const instructorNotifs = notifications.filter(n => 
            n.sentBy && !n.sentBy.includes('Admin') && 
            (n.audience === 'all' || n.audience === 'students' || 
             (n.targetGroup && this.userGroup && n.targetGroup === this.userGroup.id))
        );
        this.renderNotifications('instructorNotificationsList', instructorNotifs);
    }

    renderNotifications(elementId, notifications) {
        const element = document.getElementById(elementId);
        
        if (notifications.length === 0) {
            element.innerHTML = '<p>No notifications</p>';
            return;
        }

        const notifHtml = notifications.slice(-10).reverse().map(notification => `
            <div class="notification-item ${notification.type}">
                <div class="notification-header">
                    <strong>${notification.title}</strong>
                    <span class="notification-date">${formatDate(notification.sentDate)}</span>
                </div>
                <div class="notification-content">
                    ${notification.message}
                </div>
                <div class="notification-type">
                    <span class="badge badge-${notification.type}">${notification.type}</span>
                </div>
            </div>
        `).join('');

        element.innerHTML = notifHtml;
    }

    loadResults() {
        if (!this.userGroup) {
            document.getElementById('resultsTableBody').innerHTML = 
                '<tr><td colspan="6">No results available</td></tr>';
            return;
        }

        const submissions = getFromLocalStorage('submissions', []);
        const groupSubmissions = submissions.filter(s => 
            s.groupId === this.userGroup.id && (s.marks !== undefined || s.totalMarks !== undefined)
        );
        const tbody = document.getElementById('resultsTableBody');

        if (groupSubmissions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">No graded submissions yet</td></tr>';
            return;
        }

        const resultsHtml = groupSubmissions.map(submission => {
            const marks = submission.marks || submission.totalMarks;
            const maxMarks = submission.maxMarks || 100;
            const percentage = Math.round((marks / maxMarks) * 100);
            const grade = submission.grade || this.calculateGrade(percentage);
            
            let remarks = submission.remarks || 'No remarks';
            if (submission.type === 'mid-evaluation') {
                remarks = `D:${submission.designMarks}, F:${submission.functionalityMarks}, Doc:${submission.documentationMarks}, P:${submission.presentationMarks}. ${remarks}`;
            }

            return `
                <tr>
                    <td>${submission.type.toUpperCase()}</td>
                    <td>${marks}</td>
                    <td>${maxMarks}</td>
                    <td>${percentage}%</td>
                    <td>${remarks}</td>
                    <td><span class="badge badge-${this.getGradeClass(grade)}">${grade}</span></td>
                </tr>
            `;
        }).join('');

        tbody.innerHTML = resultsHtml;
    }

    calculateGrade(percentage) {
        if (percentage >= 90) return 'A+';
        if (percentage >= 85) return 'A';
        if (percentage >= 80) return 'A-';
        if (percentage >= 75) return 'B+';
        if (percentage >= 70) return 'B';
        if (percentage >= 65) return 'B-';
        if (percentage >= 60) return 'C+';
        if (percentage >= 55) return 'C';
        if (percentage >= 50) return 'C-';
        if (percentage >= 45) return 'D';
        return 'F';
    }

    getGradeClass(grade) {
        if (grade.startsWith('A')) return 'success';
        if (grade.startsWith('B')) return 'info';
        if (grade.startsWith('C')) return 'warning';
        return 'danger';
    }

    downloadResults() {
        showNotification('Preparing results download...', 'info');
        setTimeout(() => {
            showNotification('Results downloaded successfully!', 'success');
        }, 2000);
    }

    submitFeedback() {
        const type = document.getElementById('feedbackType').value;
        const message = document.getElementById('feedbackMessage').value;

        const feedback = {
            id: generateId(),
            studentId: this.currentUser.id,
            studentName: this.currentUser.name,
            groupId: this.userGroup ? this.userGroup.id : null,
            type,
            message,
            status: 'pending',
            date: new Date().toISOString()
        };

        const feedbackList = getFromLocalStorage('feedback', []);
        feedbackList.push(feedback);
        saveToLocalStorage('feedback', feedbackList);

        showNotification('Feedback submitted successfully!', 'success');
        document.getElementById('feedbackForm').reset();
        this.loadFeedbackHistory();
    }

    loadFeedbackHistory() {
        const feedback = getFromLocalStorage('feedback', []);
        const userFeedback = feedback.filter(f => f.studentId === this.currentUser.id);
        const tbody = document.getElementById('feedbackTableBody');

        if (userFeedback.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5">No feedback submitted yet</td></tr>';
            return;
        }

        const feedbackHtml = userFeedback.map(item => `
            <tr>
                <td>${item.type}</td>
                <td>${item.message}</td>
                <td>${formatDate(item.date)}</td>
                <td><span class="badge badge-${item.status}">${item.status}</span></td>
                <td>${item.response || 'No response yet'}</td>
            </tr>
        `).join('');

        tbody.innerHTML = feedbackHtml;
    }

    loadDeadlines() {
        const deadlinesDiv = document.getElementById('deadlinesContent');
        
        // Simulated deadlines
        const deadlines = [
            {
                title: 'Proposal Submission',
                date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                type: 'normal'
            },
            {
                title: 'Mid Evaluation',
                date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
                type: 'important'
            },
            {
                title: 'Final Project Submission',
                date: new Date(Date.now() + 42 * 24 * 60 * 60 * 1000), // 42 days from now
                type: 'urgent'
            }
        ];

        const deadlineHtml = deadlines.map(deadline => {
            const daysLeft = Math.ceil((deadline.date - new Date()) / (1000 * 60 * 60 * 24));
            const urgencyClass = daysLeft <= 3 ? 'urgent' : daysLeft <= 7 ? 'warning' : 'normal';
            
            return `
                <div class="deadline-item ${urgencyClass}">
                    <div class="deadline-header">
                        <h4>${deadline.title}</h4>
                        <span class="badge badge-${urgencyClass}">${daysLeft} days left</span>
                    </div>
                    <div class="deadline-date">
                        <i class="fas fa-calendar"></i>
                        ${formatDate(deadline.date)}
                    </div>
                    ${daysLeft <= 3 ? `
                        <div class="deadline-warning">
                            <i class="fas fa-exclamation-triangle"></i>
                            Deadline approaching soon!
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');

        deadlinesDiv.innerHTML = deadlineHtml;
    }

    viewSubmission(submissionId) {
        const submissions = getFromLocalStorage('submissions', []);
        const submission = submissions.find(s => s.id === submissionId);
        
        if (submission) {
            const content = `
                <div class="submission-details">
                    <p><strong>Group ID:</strong> ${submission.groupId}</p>
                    <p><strong>Title:</strong> ${submission.title || 'Untitled'}</p>
                    <p><strong>Type:</strong> ${submission.type}</p>
                    <p><strong>Submitted Date:</strong> ${formatDate(submission.submittedDate)}</p>
                    <p><strong>Status:</strong> ${submission.status}</p>
                    ${submission.description ? `<p><strong>Description:</strong> ${submission.description}</p>` : ''}
                    ${submission.marks ? `<p><strong>Marks:</strong> ${submission.marks}/100</p>` : ''}
                    ${submission.remarks ? `<p><strong>Remarks:</strong> ${submission.remarks}</p>` : ''}
                </div>
            `;
            
            createModal('Submission Details', content, [
                { text: 'Close', class: 'btn-secondary', action: 'close' }
            ]);
        }
    }
}

// Global functions for onclick handlers
let studentDashboard;

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    studentDashboard = new StudentDashboard();
});
