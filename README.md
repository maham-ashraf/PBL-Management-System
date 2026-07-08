# PBL Management System (Frontend-Based Simulation)

A comprehensive Project-Based Learning Management System built with HTML, CSS, and JavaScript that simulates a real-world PBL management platform with role-based authentication and LocalStorage data persistence.

## Features

### 🔐 Authentication System
- Role-based login (Admin, Instructor, Student)
- Session management with LocalStorage
- Secure demo accounts

### 🏠 Home Page
- Professional landing page with modern UI
- Responsive navigation
- Information sections about PBL
- Contact form
- Gallery showcase

### 👨‍💼 Admin Dashboard (PBL Manager)
- **Schedule Management**: Add/edit PBL schedules
- **Evaluation Management**: Review proposals, mid and final evaluations
- **File Handling**: Simulated file management with download options
- **Notification System**: Send notifications to users (Normal/Important/Urgent)
- **Feedback/Complaint System**: Handle student feedback and complaints

### 👨‍🏫 Instructor Dashboard
- **Group Approval**: Review and approve group creation requests
- **Proposal Review**: Evaluate and provide feedback on proposals
- **Evaluation System**: Grade proposals and mid evaluations
- **Notifications**: Send targeted notifications to students
- **Dashboard Analytics**: Track progress and statistics

### 👨‍🎓 Student Dashboard (Group-Based)
- **Group Management**: Create groups (max 3 members)
- **Submissions**: Submit proposals, mid and final evaluations
- **Progress Tracker**: Visual progress through project stages
- **Notifications**: Separate admin and instructor notifications
- **Results**: View grades and download results
- **Feedback System**: Submit complaints and feedback
- **Deadlines**: Track upcoming deadlines with alerts

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@pbl.com | password |
| Instructor | instructor@pbl.com | password |
| Student | student@pbl.com | password |

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with responsive design
- **Icons**: Font Awesome 6.0
- **Storage**: LocalStorage (simulates backend database)
- **Architecture**: Component-based, modular JavaScript

## Project Structure

```
PBL-Management-System/
├── index.html                 # Home page
├── login.html                 # Login page
├── admin-dashboard.html        # Admin dashboard
├── instructor-dashboard.html   # Instructor dashboard
├── student-dashboard.html      # Student dashboard
├── css/
│   └── style.css              # Main stylesheet
├── js/
│   ├── auth.js               # Authentication system
│   ├── script.js             # Home page functionality
│   ├── admin-dashboard.js     # Admin dashboard logic
│   ├── instructor-dashboard.js # Instructor dashboard logic
│   └── student-dashboard.js  # Student dashboard logic
└── README.md                 # Project documentation
```

## Key Features

### Data Management
- All data stored in LocalStorage
- Simulates real-time data updates
- Maintains relationships between users, groups, and submissions
- Persistent across browser sessions

### User Experience
- Modern, responsive UI design
- Smooth transitions and animations
- Real-time notifications
- Progress tracking with visual indicators
- Mobile-friendly interface

### Security
- Role-based access control
- Session management
- Input validation
- Data persistence

## Getting Started

1. Clone or download the project
2. Open `index.html` in a web browser
3. Use demo accounts to explore different roles
4. All data is stored locally in your browser

## Workflow

### Student Workflow
1. **Login** as student
2. **Create Group** (max 3 members)
3. **Wait for Approval** from instructor
4. **Submit Proposal** for project
5. **Submit Mid Evaluation** with progress report
6. **Submit Final Evaluation** with completed project
7. **View Results** and download certificates

### Instructor Workflow
1. **Login** as instructor
2. **Review Group Requests** and approve/reject
3. **Evaluate Proposals** with feedback
4. **Grade Submissions** and provide remarks
5. **Send Notifications** to students
6. **Monitor Progress** through analytics

### Admin Workflow
1. **Login** as admin
2. **Manage Schedules** for PBL activities
3. **Review All Submissions** across the system
4. **Send System Notifications** to all users
5. **Handle Feedback** and complaints
6. **Monitor System Health** through statistics

## Data Structure

The system uses LocalStorage to maintain the following data collections:

- **users**: User accounts and profiles
- **groups**: Student groups with member information
- **submissions**: All project submissions (proposals, evaluations)
- **notifications**: System notifications and announcements
- **schedules**: PBL activity schedules
- **feedback**: Student feedback and complaints

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Future Enhancements

- Real backend integration
- File upload functionality
- Advanced analytics and reporting
- Email notifications
- Mobile app development
- Integration with learning management systems

## Contributing

This is a frontend simulation project. Feel free to:
- Report bugs and issues
- Suggest improvements
- Contribute to the codebase
- Enhance the UI/UX

## License

This project is for educational purposes. Feel free to use and modify as needed.

---

**Note**: This is a frontend simulation that mimics a real PBL management system. All data is stored locally in the browser and will persist across sessions within the same browser.
