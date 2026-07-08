// Instructor Dashboard JavaScript - Fully Dynamic & Connected
// PBL Management System - Real-time LocalStorage Integration

class InstructorDashboard {
    constructor() {
        this.currentUser = null;
        this.assignedDepartment = null;
        this.init();
    }

    init() {
        // Check authentication
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (!loggedInUser || loggedInUser.role !== 'instructor') {
            window.location.href = 'login.html';
            return;
        }

        this.currentUser = loggedInUser;
        this.loadInstructorDepartment();
        this.setupEventListeners();
        this.loadUserData();
        this.loadDashboardData();
        this.showSection('dashboard');
        this.setupNotificationTargetListener();
    }

    loadInstructorDepartment() {
        const deptInstructors = JSON.parse(localStorage.getItem('department_instructors') || '{}');
        for (const [dept, instructor] of Object.entries(deptInstructors)) {
            if (instructor.id === this.currentUser.id || instructor.email === this.currentUser.email) {
                this.assignedDepartment = dept;
                break;
            }
        }
        if (!this.assignedDepartment) {
            this.assignedDepartment = this.currentUser.department || 'BSIT';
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

        const notificationForm = document.getElementById('notificationForm');
        if (notificationForm) {
            notificationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.sendNotification();
            });
        }

        const evaluationForm = document.getElementById('evaluationForm');
        if (evaluationForm) {
            evaluationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitEvaluation();
            });
        }
    }

    setupNotificationTargetListener() {
        const targetSelect = document.getElementById('notificationTarget');
        const specificContainer = document.getElementById('specificGroupContainer');
        if (targetSelect && specificContainer) {
            targetSelect.addEventListener('change', (e) => {
                specificContainer.style.display = e.target.value === 'specific' ? 'block' : 'none';
            });
        }
    }

    loadUserData() {
        const userNameEl = document.getElementById('userName');
        const userAvatarEl = document.getElementById('userAvatar');
        if (userNameEl) userNameEl.textContent = this.currentUser.name;
        if (userAvatarEl) userAvatarEl.textContent = this.currentUser.name.charAt(0).toUpperCase();
    }

    showSection(sectionName) {
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none';
        });

        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.style.display = 'block';
            targetSection.classList.add('active');
        }

        switch(sectionName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'groups':
                this.loadGroupRequests();
                this.loadAssignedGroups();
                break;
            case 'proposals':
                this.loadProposals();
                break;
            case 'evaluation':
                this.loadMidEvaluations();
                this.loadFinalEvaluations();
                break;
            case 'notifications':
                this.loadAdminNotifications();
                this.loadSentNotifications();
                this.loadGroupOptions();
                break;
        }
    }

    // ==================== DASHBOARD ====================
    loadDashboardData() {
        // Use DataManager for unified data access
        const groups = dataManager.getGroupsByDepartment(this.assignedDepartment);
        const myGroups = groups.filter(g => g.status === 'approved' || g.requestStatus === 'Accepted');
        
        // Get evaluations for these groups
        const evaluations = dataManager.getEvaluationsByDepartment(this.assignedDepartment);
        const completedEvals = evaluations.filter(e => e.status === 'completed');
        const pendingEvals = evaluations.filter(e => e.status !== 'completed');
        
        const totalGroupsEl = document.getElementById('totalGroups');
        const pendingEvalsEl = document.getElementById('pendingEvaluations');
        const completedEvalsEl = document.getElementById('completedEvaluations');
        const progressPctEl = document.getElementById('progressPercentage');
        const progressBarEl = document.getElementById('progressBar');
        
        if (totalGroupsEl) totalGroupsEl.textContent = myGroups.length;
        if (pendingEvalsEl) pendingEvalsEl.textContent = pendingEvals.length;
        if (completedEvalsEl) completedEvalsEl.textContent = completedEvals.length;
        
        const progress = this.calculateProgress(myGroups, evaluations);
        if (progressPctEl) progressPctEl.textContent = `${progress}%`;
        if (progressBarEl) progressBarEl.style.width = `${progress}%`;

        this.loadRecentActivity();
    }

    calculateProgress(groups, evaluations) {
        if (groups.length === 0) return 0;
        let totalProgress = 0;
        groups.forEach(group => {
            const groupEvals = evaluations.filter(e => e.groupId === group.id);
            let groupProgress = 0;
            // Check for proposal (stored in proposals)
            const proposals = dataManager.getProposalsByGroup(group.id);
            if (proposals.length > 0) groupProgress += 25;
            // Check for mid evaluation
            if (groupEvals.some(e => e.type === 'mid')) groupProgress += 35;
            // Check for final evaluation
            if (groupEvals.some(e => e.type === 'final')) groupProgress += 40;
            totalProgress += groupProgress;
        });
        return Math.round(totalProgress / groups.length);
    }

    loadRecentActivity() {
        // Use DataManager for unified data access
        const groups = dataManager.getGroupsByDepartment(this.assignedDepartment);
        const proposals = dataManager.getProposalsByDepartment(this.assignedDepartment);
        const requests = dataManager.getGroupRequestsByDepartment(this.assignedDepartment);
        
        const activities = [];
        
        // Recent pending group requests
        requests.filter(r => r.status === 'pending').slice(-3).reverse().forEach(request => {
            activities.push({
                type: 'request',
                message: `New group request: ${request.groupName || request.name || 'Unknown'}`,
                date: request.createdAt || new Date().toISOString(),
                icon: 'fa-user-plus',
                color: '#ff9800'
            });
        });
        
        // Recent proposals
        proposals.slice(-3).reverse().forEach(prop => {
            const group = groups.find(g => g.id === prop.groupId);
            activities.push({
                type: 'submission',
                message: `Proposal "${prop.title}" from ${group ? group.name : prop.groupId}`,
                date: prop.createdAt || new Date().toISOString(),
                icon: 'fa-file-alt',
                color: '#2196f3'
            });
        });
        
        activities.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        const container = document.getElementById('recentActivity');
        if (!container) return;
        
        if (activities.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>No recent activity</p>
                </div>`;
            return;
        }
        
        container.innerHTML = activities.slice(0, 5).map(activity => `
            <div class="activity-item">
                <i class="fas ${activity.icon}" style="background: ${activity.color}20; color: ${activity.color};"></i>
                <div class="activity-content">
                    <p>${activity.message}</p>
                    <small>${this.formatDate(activity.date)}</small>
                </div>
            </div>
        `).join('');
    }

    // ==================== GROUP REQUESTS ====================
    loadGroupRequests() {
        const tbody = document.getElementById('groupsTableBody');
        const badge = document.getElementById('pendingRequestsBadge');
        
        if (!tbody) return;
        
        // Use DataManager to get group requests
        const pendingRequests = dataManager.getGroupRequestsByDepartment(this.assignedDepartment)
            .filter(r => r.status === 'pending');
        
        if (badge) badge.textContent = `${pendingRequests.length} Pending`;
        
        if (pendingRequests.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No pending group requests</td></tr>';
            return;
        }

        tbody.innerHTML = pendingRequests.map(request => {
            const studentIds = request.studentIds || [];
            const membersList = studentIds.map(id => {
                const student = dataManager.getStudentById(id);
                return student ? student.name : id;
            }).join(', ');
            
            return `
                <tr>
                    <td>${request.id}</td>
                    <td>${request.groupName || request.name || 'Unnamed Group'}</td>
                    <td>${request.department}</td>
                    <td>${membersList || 'No members'}</td>
                    <td>${this.formatDate(request.createdAt)}</td>
                    <td><span class="badge badge-pending">Pending</span></td>
                    <td>
                        <button class="btn btn-sm btn-success" onclick="instructorDashboard.acceptGroup('${request.id}')">
                            <i class="fas fa-check"></i> Accept
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="instructorDashboard.rejectGroup('${request.id}')">
                            <i class="fas fa-times"></i> Reject
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="instructorDashboard.viewRequest('${request.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    loadAssignedGroups() {
        const tbody = document.getElementById('assignedGroupsTableBody');
        if (!tbody) return;
        
        // Use DataManager
        const assignedGroups = dataManager.getGroupsByDepartment(this.assignedDepartment)
            .filter(g => g.status === 'approved' || g.requestStatus === 'Accepted');
        
        if (assignedGroups.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No assigned groups</td></tr>';
            return;
        }

        tbody.innerHTML = assignedGroups.map(group => {
            const membersList = group.members ? group.members.map(m => m.name || m).join(', ') : 'No members';
            return `
                <tr>
                    <td>${group.id}</td>
                    <td>${group.name}</td>
                    <td>${group.department}</td>
                    <td>${membersList}</td>
                    <td><span class="badge badge-approved">Approved</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="instructorDashboard.viewGroup('${group.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    acceptGroup(requestId) {
        // Use DataManager to process the request
        const result = dataManager.processGroupRequest(requestId, 'accept', this.currentUser.id);
        
        if (result) {
            this.showToast('Group accepted successfully', 'success');
            this.loadGroupRequests();
            this.loadAssignedGroups();
            this.loadDashboardData();
        }
    }

    rejectGroup(requestId) {
        // Use DataManager to process the request
        const result = dataManager.processGroupRequest(requestId, 'reject', this.currentUser.id);
        
        if (result) {
            this.showToast('Group rejected', 'info');
            this.loadGroupRequests();
            this.loadDashboardData();
        }
    }

    viewRequest(requestId) {
        const request = dataManager.getGroupRequestById(requestId);
        if (!request) return;
        
        const studentIds = request.studentIds || [];
        const membersList = studentIds.map(id => {
            const student = dataManager.getStudentById(id);
            return `<li>${student ? student.name : id} (${id})</li>`;
        }).join('');
        
        const content = `
            <div style="padding: 0;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                    <h4 style="margin: 0;">${request.groupName || 'Group Request'}</h4>
                    <p style="margin: 5px 0 0 0; opacity: 0.9;">${request.id}</p>
                </div>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                    <p style="margin: 0 0 10px 0; font-weight: 600;">Requested Members</p>
                    <ul style="margin: 0; padding-left: 20px;">${membersList}</ul>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px;">
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Department</p>
                        <p style="margin: 0; font-weight: 600;">${request.department}</p>
                    </div>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Status</p>
                        <p style="margin: 0; font-weight: 600;">${request.status}</p>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('groupModalContent').innerHTML = content;
        document.getElementById('groupModal').style.display = 'flex';
    }

    viewGroup(groupId) {
        const group = dataManager.getGroupById(groupId);
        
        if (group) {
            const membersList = group.members ? group.members.map(m => {
                const student = dataManager.getStudentById(m.id || m.studentId || m);
                return `<li>${student ? student.name : (m.name || m)} ${student ? `(${student.studentId})` : ''}</li>`;
            }).join('') : '<li>No members</li>';
            
            const content = `
                <div style="padding: 0;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                        <h4 style="margin: 0;">${group.name}</h4>
                        <p style="margin: 5px 0 0 0; opacity: 0.9;">${group.id}</p>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                            <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Department</p>
                            <p style="margin: 0; font-weight: 600;">${group.department}</p>
                        </div>
                        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                            <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Status</p>
                            <p style="margin: 0; font-weight: 600;">${group.status || 'Pending'}</p>
                        </div>
                        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                            <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Created</p>
                            <p style="margin: 0; font-weight: 600;">${this.formatDate(group.createdAt)}</p>
                        </div>
                        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                            <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Instructor</p>
                            <p style="margin: 0; font-weight: 600;">${group.instructor || 'Not assigned'}</p>
                        </div>
                    </div>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 10px 0; font-weight: 600;">Members</p>
                        <ul style="margin: 0; padding-left: 20px;">${membersList}</ul>
                    </div>
                </div>
            `;
            
            document.getElementById('groupModalContent').innerHTML = content;
            document.getElementById('groupModal').style.display = 'flex';
        }
    }

    // ==================== PROPOSALS ====================
    loadProposals() {
        const tbody = document.getElementById('proposalsTableBody');
        if (!tbody) return;
        
        // Use DataManager
        const proposals = dataManager.getProposalsByDepartment(this.assignedDepartment);
        const groups = dataManager.getGroupsByDepartment(this.assignedDepartment);
        
        if (proposals.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No proposals submitted yet</td></tr>';
            return;
        }

        tbody.innerHTML = proposals.map(proposal => {
            const group = groups.find(g => g.id === proposal.groupId);
            const submitter = dataManager.getStudentById(proposal.submittedBy);
            return `
                <tr>
                    <td>${proposal.groupId}</td>
                    <td>${group ? group.name : proposal.groupId}</td>
                    <td>${proposal.title || 'Untitled Proposal'}</td>
                    <td>${submitter ? submitter.name : proposal.submittedByName || 'Unknown'}</td>
                    <td>${this.formatDate(proposal.createdAt || proposal.submittedDate)}</td>
                    <td><span class="badge badge-${proposal.status ? proposal.status.toLowerCase() : 'submitted'}">${proposal.status || 'Submitted'}</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="instructorDashboard.viewProposal('${proposal.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    viewProposal(proposalId) {
        const proposal = dataManager.getProposalById(proposalId);
        if (!proposal) return;
        
        const group = dataManager.getGroupById(proposal.groupId);
        const submitter = dataManager.getStudentById(proposal.submittedBy);
        
        const content = `
            <div style="padding: 0;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                    <h4 style="margin: 0;">${proposal.title || 'Project Proposal'}</h4>
                    <p style="margin: 5px 0 0 0; opacity: 0.9;">${proposal.groupId}</p>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Group</p>
                        <p style="margin: 0; font-weight: 600;">${group ? group.name : proposal.groupId}</p>
                    </div>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Submitted By</p>
                        <p style="margin: 0; font-weight: 600;">${submitter ? submitter.name : proposal.submittedByName || 'Unknown'}</p>
                    </div>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Submitted Date</p>
                        <p style="margin: 0; font-weight: 600;">${this.formatDate(proposal.createdAt || proposal.submittedDate)}</p>
                    </div>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <p style="margin: 0 0 5px 0; font-size: 12px; color: #666;">Status</p>
                        <p style="margin: 0; font-weight: 600;">${proposal.status || 'Submitted'}</p>
                    </div>
                </div>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                    <p style="margin: 0 0 10px 0; font-weight: 600;">Description</p>
                    <p style="margin: 0; line-height: 1.6;">${proposal.description || 'No description provided.'}</p>
                </div>
                ${proposal.remarks ? `
                <div style="margin-top: 15px; padding: 15px; background: #fff3e0; border-left: 4px solid #ff9800; border-radius: 8px;">
                    <p style="margin: 0 0 5px 0; font-weight: 600; color: #f57c00;">Remarks</p>
                    <p style="margin: 0;">${proposal.remarks}</p>
                </div>
                ` : ''}
            </div>
        `;
        
        document.getElementById('proposalModalContent').innerHTML = content;
        
        const addRemarksBtn = document.getElementById('addRemarksBtn');
        if (addRemarksBtn) {
            addRemarksBtn.onclick = () => this.addProposalRemarks(proposalId);
        }
        
        document.getElementById('proposalModal').style.display = 'flex';
    }

    addProposalRemarks(proposalId) {
        const remarks = prompt('Enter your remarks for this proposal:');
        if (remarks === null) return;
        
        // Use DataManager
        dataManager.updateProposal(proposalId, {
            remarks: remarks,
            remarksBy: this.currentUser.name,
            remarksAt: new Date().toISOString(),
            status: 'reviewed'
        });
        
        this.showToast('Remarks added successfully', 'success');
        this.closeProposalModal();
        this.loadProposals();
    }

    // ==================== EVALUATIONS ====================
    loadMidEvaluations() {
        const tbody = document.getElementById('midEvaluationsTableBody');
        if (!tbody) return;
        
        // Use DataManager
        const evaluations = dataManager.getEvaluationsByDepartment(this.assignedDepartment)
            .filter(e => e.type === 'mid');
        const groups = dataManager.getGroupsByDepartment(this.assignedDepartment);
        
        if (evaluations.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No mid evaluations available</td></tr>';
            return;
        }

        tbody.innerHTML = evaluations.map(evaluation => {
            const group = groups.find(g => g.id === evaluation.groupId);
            const total = evaluation.totalMarks || ((evaluation.designMarks || 0) + (evaluation.functionalityMarks || 0) + (evaluation.documentationMarks || 0) + (evaluation.presentationMarks || 0));
            const isGraded = evaluation.status === 'completed';
            
            return `
                <tr>
                    <td>${evaluation.groupId}</td>
                    <td>${group ? group.name : evaluation.groupId}</td>
                    <td>${evaluation.title || 'Mid Evaluation'}</td>
                    <td>${evaluation.designMarks !== null && evaluation.designMarks !== undefined ? evaluation.designMarks : '-'}</td>
                    <td>${evaluation.functionalityMarks !== null && evaluation.functionalityMarks !== undefined ? evaluation.functionalityMarks : '-'}</td>
                    <td>${evaluation.documentationMarks !== null && evaluation.documentationMarks !== undefined ? evaluation.documentationMarks : '-'}</td>
                    <td>${evaluation.presentationMarks !== null && evaluation.presentationMarks !== undefined ? evaluation.presentationMarks : '-'}</td>
                    <td><strong>${isGraded ? total : 'Not graded'}</strong></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="instructorDashboard.openEvaluationModal('${evaluation.groupId}', '${evaluation.id}', 'mid')">
                            <i class="fas fa-edit"></i> ${isGraded ? 'Edit' : 'Grade'}
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    loadFinalEvaluations() {
        const tbody = document.getElementById('finalEvaluationsTableBody');
        if (!tbody) return;
        
        // Use DataManager
        const evaluations = dataManager.getEvaluationsByDepartment(this.assignedDepartment)
            .filter(e => e.type === 'final');
        const groups = dataManager.getGroupsByDepartment(this.assignedDepartment);
        
        if (evaluations.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No final evaluations available</td></tr>';
            return;
        }

        tbody.innerHTML = evaluations.map(evaluation => {
            const group = groups.find(g => g.id === evaluation.groupId);
            const isGraded = evaluation.status === 'completed';
            
            return `
                <tr>
                    <td>${evaluation.groupId}</td>
                    <td>${group ? group.name : evaluation.groupId}</td>
                    <td>${evaluation.title || 'Final Evaluation'}</td>
                    <td>${isGraded ? evaluation.finalMarks : 'Not graded'}</td>
                    <td>${evaluation.grade || '-'}</td>
                    <td><span class="badge badge-${isGraded ? 'reviewed' : 'pending'}">${isGraded ? 'Completed' : 'Pending'}</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="instructorDashboard.openEvaluationModal('${evaluation.groupId}', '${evaluation.id}', 'final')">
                            <i class="fas fa-edit"></i> ${isGraded ? 'Edit' : 'Grade'}
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    openEvaluationModal(groupId, evaluationId, type) {
        const evaluation = dataManager.getEvaluationById(evaluationId);
        const group = dataManager.getGroupById(groupId);
        
        if (!evaluation) return;
        
        document.getElementById('evaluationGroupId').value = evaluationId;
        document.getElementById('evaluationType').value = type;
        document.getElementById('evalGroupName').textContent = group ? group.name : groupId;
        document.getElementById('evalProjectTitle').textContent = evaluation.title || 'Project';
        
        const midFields = document.getElementById('midEvaluationFields');
        const finalFields = document.getElementById('finalEvaluationFields');
        
        if (type === 'mid') {
            midFields.style.display = 'block';
            finalFields.style.display = 'none';
            document.getElementById('evaluationModalTitle').textContent = 'Mid Evaluation';
            
            document.getElementById('designMarks').value = evaluation.designMarks || '';
            document.getElementById('functionalityMarks').value = evaluation.functionalityMarks || '';
            document.getElementById('documentationMarks').value = evaluation.documentationMarks || '';
            document.getElementById('presentationMarks').value = evaluation.presentationMarks || '';
        } else {
            midFields.style.display = 'none';
            finalFields.style.display = 'block';
            document.getElementById('evaluationModalTitle').textContent = 'Final Evaluation';
            
            document.getElementById('finalMarks').value = evaluation.marks || '';
            document.getElementById('finalGrade').value = evaluation.grade || '';
        }
        
        document.getElementById('evaluationRemarks').value = evaluation.remarks || '';
        document.getElementById('evaluationModal').style.display = 'flex';
    }

    submitEvaluation() {
        const evaluationId = document.getElementById('evaluationGroupId').value;
        const type = document.getElementById('evaluationType').value;
        const remarks = document.getElementById('evaluationRemarks').value;
        
        if (type === 'mid') {
            const designMarks = parseInt(document.getElementById('designMarks').value) || 0;
            const functionalityMarks = parseInt(document.getElementById('functionalityMarks').value) || 0;
            const documentationMarks = parseInt(document.getElementById('documentationMarks').value) || 0;
            const presentationMarks = parseInt(document.getElementById('presentationMarks').value) || 0;
            
            dataManager.updateEvaluation(evaluationId, {
                designMarks: designMarks,
                functionalityMarks: functionalityMarks,
                documentationMarks: documentationMarks,
                presentationMarks: presentationMarks,
                totalMarks: designMarks + functionalityMarks + documentationMarks + presentationMarks,
                remarks: remarks,
                status: 'completed'
            });
        } else {
            const finalMarks = parseInt(document.getElementById('finalMarks').value) || 0;
            const grade = document.getElementById('finalGrade').value;
            
            dataManager.updateEvaluation(evaluationId, {
                finalMarks: finalMarks,
                grade: grade,
                remarks: remarks,
                status: 'completed'
            });
        }
        
        this.showToast('Evaluation submitted successfully', 'success');
        this.closeEvaluationModal();
        this.loadMidEvaluations();
        this.loadFinalEvaluations();
        this.loadDashboardData();
    }

    // ==================== NOTIFICATIONS ====================
    
    // Load Admin Notifications (Incoming)
    loadAdminNotifications() {
        // Admin sends instructor notifications to 'instructor_notifications' key
        const instructorNotifications = JSON.parse(localStorage.getItem('instructor_notifications') || '[]');
        const generalNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        
        const tbody = document.getElementById('adminNotificationsTableBody');
        const badge = document.getElementById('adminNotifBadge');
        
        if (!tbody) return;
        
        // Combine both sources - filter for admin-sent notifications
        const allNotifications = [...instructorNotifications, ...generalNotifications];
        
        // Filter notifications sent by Admin
        const adminNotifications = allNotifications.filter(n => {
            const isFromAdmin = n.senderRole === 'admin' || n.source === 'admin' || n.sentByRole === 'admin' || n.source === 'system';
            return isFromAdmin;
        });
        
        // Update badge count
        if (badge) {
            const unreadCount = adminNotifications.filter(n => !n.read).length;
            badge.textContent = `${unreadCount} New`;
        }
        
        if (adminNotifications.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="empty-state">No notifications from Admin</td></tr>';
            return;
        }

        tbody.innerHTML = adminNotifications.slice().reverse().map(notification => `
            <tr style="${!notification.read ? 'background: #fff3e0;' : ''}">
                <td>${notification.message || notification.title || 'No message'}</td>
                <td><span class="badge badge-${notification.type || notification.priority || 'normal'}">${notification.type || notification.priority || 'normal'}</span></td>
                <td>${this.formatDateTime(notification.timestamp || notification.sentDate || notification.date)}</td>
                <td><span class="badge badge-admin">Sent by Admin</span></td>
            </tr>
        `).join('');
        
        // Mark as read after displaying
        let updatedInstructor = false;
        let updatedGeneral = false;
        
        instructorNotifications.forEach(n => {
            const isFromAdmin = n.senderRole === 'admin' || n.source === 'admin' || n.sentByRole === 'admin' || n.source === 'system';
            if (isFromAdmin && !n.read) {
                n.read = true;
                updatedInstructor = true;
            }
        });
        
        generalNotifications.forEach(n => {
            const isFromAdmin = n.senderRole === 'admin' || n.source === 'admin' || n.sentByRole === 'admin' || n.source === 'system';
            if (isFromAdmin && !n.read) {
                n.read = true;
                updatedGeneral = true;
            }
        });
        
        if (updatedInstructor) {
            localStorage.setItem('instructor_notifications', JSON.stringify(instructorNotifications));
        }
        if (updatedGeneral) {
            localStorage.setItem('notifications', JSON.stringify(generalNotifications));
        }
    }

    // Load Sent Notifications (Outgoing History)
    loadSentNotifications() {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        const tbody = document.getElementById('notificationsTableBody');
        
        if (!tbody) return;
        
        // Filter notifications sent by this instructor
        const instructorNotifications = notifications.filter(n => 
            n.senderRole === 'instructor' || 
            n.source === 'instructor' || 
            n.sentBy === this.currentUser.name
        );
        
        if (instructorNotifications.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No notifications sent yet</td></tr>';
            return;
        }

        tbody.innerHTML = instructorNotifications.slice().reverse().map(notification => `
            <tr>
                <td>${notification.title || 'No Title'}</td>
                <td>${notification.message ? notification.message.substring(0, 50) + '...' : 'No message'}</td>
                <td><span class="badge badge-${notification.type || 'normal'}">${notification.type || 'normal'}</span></td>
                <td>${notification.target || notification.targetGroup || 'All Groups'}</td>
                <td>${this.formatDateTime(notification.timestamp || notification.sentDate || notification.date)}</td>
                <td><span class="badge badge-instructor">Sent by Instructor</span></td>
            </tr>
        `).join('');
    }

    loadGroupOptions() {
        const select = document.getElementById('targetGroup');
        if (!select) return;
        
        // Use DataManager
        const assignedGroups = dataManager.getGroupsByDepartment(this.assignedDepartment)
            .filter(g => g.status === 'approved' || g.requestStatus === 'Accepted');
        
        select.innerHTML = '<option value="">Select a group</option>';
        assignedGroups.forEach(group => {
            const option = document.createElement('option');
            option.value = group.id;
            option.textContent = `${group.name} (${group.id})`;
            select.appendChild(option);
        });
    }

    sendNotification() {
        const title = document.getElementById('notificationTitle').value;
        const type = document.getElementById('notificationType').value;
        const target = document.getElementById('notificationTarget').value;
        const specificGroup = document.getElementById('targetGroup').value;
        const message = document.getElementById('notificationMessage').value;
        
        if (!title || !message) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }
        
        // Determine target label
        let targetLabel = 'All Groups';
        let groupId = null;
        if (target === 'specific' && specificGroup) {
            const group = dataManager.getGroupById(specificGroup);
            targetLabel = group ? group.name : specificGroup;
            groupId = specificGroup;
        } else if (target === 'department') {
            targetLabel = this.assignedDepartment;
        }
        
        // Use DataManager to create notification
        dataManager.createNotification({
            title: title,
            type: type,
            message: message,
            senderRole: 'instructor',
            source: 'instructor',
            sentBy: this.currentUser.name,
            sentById: this.currentUser.id,
            target: targetLabel,
            targetGroup: groupId,
            groupId: groupId,
            audience: target === 'specific' ? 'group' : (target === 'department' ? 'department' : 'all'),
            department: this.assignedDepartment
        });
        
        this.showToast('Notification sent successfully', 'success');
        document.getElementById('notificationForm').reset();
        this.loadSentNotifications();
        this.loadDashboardData();
    }

    // ==================== UTILITIES ====================
    formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }

    formatDateTime(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    closeEvaluationModal() {
        document.getElementById('evaluationModal').style.display = 'none';
    }

    closeProposalModal() {
        document.getElementById('proposalModal').style.display = 'none';
    }

    closeGroupModal() {
        document.getElementById('groupModal').style.display = 'none';
    }
}

// Global instance
let instructorDashboard;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    instructorDashboard = new InstructorDashboard();
});

// Global functions for onclick handlers
function closeEvaluationModal() { instructorDashboard.closeEvaluationModal(); }
function closeProposalModal() { instructorDashboard.closeProposalModal(); }
function closeGroupModal() { instructorDashboard.closeGroupModal(); }
function logout() {
    localStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
}
