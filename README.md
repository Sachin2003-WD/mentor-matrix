# Mentor Matrix

A comprehensive mentoring platform connecting students with mentors for personalized academic guidance and professional development. Built with Firebase for real-time collaboration and seamless user experience.

## 🚀 Features

### Core Functionality
- **Role-based Access Control**: Separate dashboards for Students, Faculty (Mentors), and Administrators
- **User Management**: Complete CRUD operations for users with role-based permissions
- **Mentor-Student Matching**: Intelligent assignment and management of mentoring relationships
- **Session Management**: Schedule, track, and manage mentoring sessions
- **Resource Sharing**: Upload, share, and download study materials and resources
- **Real-time Communication**: Built-in messaging system with Firebase Firestore
- **Analytics Dashboard**: Track mentoring progress and system statistics
- **Live Updates**: Real-time data synchronization across all dashboards

### Security Features
- **Firebase Authentication**: Secure email/password authentication
- **Firestore Security Rules**: Role-based data access control
- **File Upload Security**: Secure file storage with Firebase Storage
- **Real-time Security**: Protected real-time data synchronization
- **Input Validation**: Comprehensive data validation
- **CORS Protection**: Secure cross-origin requests

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling and development
- **Tailwind CSS** for styling
- **Radix UI** components for accessibility
- **React Query** for data fetching and caching
- **React Router** for navigation
- **Firebase SDK** for backend integration

### Backend
- **Firebase Authentication** for user management
- **Firestore** for real-time database
- **Firebase Storage** for file uploads
- **Firebase Security Rules** for data protection
- **Real-time Listeners** for live updates

## 📁 Project Structure

```
Mentor_Matrix/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── dashboards/  # Role-specific dashboards
│   │   │   └── ui/         # Base UI components
│   │   ├── services/       # Firebase service layer
│   │   │   ├── auth.ts     # Authentication services
│   │   │   ├── meetings.ts # Meeting management
│   │   │   ├── messages.ts # Real-time messaging
│   │   │   ├── resources.ts# Resource management
│   │   │   └── users.ts    # User management
│   │   ├── contexts/       # React contexts
│   │   │   └── AuthContext.tsx
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Firebase configuration
│   │   ├── utils/          # Utility functions
│   │   └── pages/          # Page components
│   ├── public/             # Static assets
│   └── package.json
├── setup-firebase.md        # Firebase setup guide
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ 
- **Firebase account**
- **npm** or **yarn** package manager

### Quick Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd Mentor_Matrix
```

2. **Install dependencies**
```bash
cd frontend
npm install
```

3. **Set up Firebase**
   - Follow the detailed guide in [setup-firebase.md](setup-firebase.md)
   - Create a Firebase project
   - Enable Authentication, Firestore, and Storage
   - Copy your Firebase config to `.env`

4. **Configure environment variables**

Create `frontend/.env` file:
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

5. **Start the development server**
```bash
npm run dev
```

6. **Open your browser to `http://localhost:5173`**

## 🔥 Firebase Setup

For detailed Firebase setup instructions, see [setup-firebase.md](setup-firebase.md).

### Quick Firebase Setup:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Email/Password)
4. Create Firestore Database (test mode)
5. Enable Storage (test mode)
6. Get your config and add to `.env`

## 📊 Database Collections

### Users Collection
- **Fields**: uid, email, name, role, phone, department, profilePicture, mentor, mentees, createdAt, updatedAt
- **Roles**: student, faculty, admin
- **Relationships**: Self-referencing for mentor-mentee relationships

### Meetings Collection
- **Fields**: title, description, mentor, student, scheduledAt, duration, status, meetingLink, notes, createdAt, updatedAt
- **Statuses**: scheduled, completed, cancelled

### Resources Collection
- **Fields**: title, description, type, fileUrl, fileName, fileSize, mimeType, uploadedBy, sharedWith, isPublic, tags, createdAt, updatedAt
- **Types**: document, video, link, other

### Messages Collection
- **Fields**: sender, recipient, content, messageType, conversationId, attachments, isRead, readAt, createdAt, updatedAt
- **Types**: text, file, image, meeting_invite

## 🎯 User Roles & Permissions

### Student
- View assigned mentor and peer students
- View upcoming and past sessions
- Download shared resources
- Update personal profile
- Send real-time messages to mentor
- Access learning materials

### Faculty (Mentor)
- Manage assigned mentees
- Schedule and manage sessions
- Upload and share resources
- View mentoring statistics
- Update personal profile
- Real-time communication with students

### Admin
- Manage all users (CRUD operations)
- Assign/remove mentor-student relationships
- View system-wide statistics
- Manage all sessions and resources
- System administration
- Real-time monitoring

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Code Structure

The project follows a clean architecture pattern:

- **Frontend**: Component-based architecture with Firebase integration
- **Services**: Firebase service layer for data management
- **Contexts**: React contexts for state management
- **Real-time**: Firestore listeners for live updates

## 🚀 Deployment

### Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Build the project:
```bash
npm run build
```

3. Deploy to Firebase:
```bash
firebase init hosting
firebase deploy
```

### Environment Setup

For production, update your Firebase security rules and configure proper authentication settings.

## 🔐 Security

The application uses Firebase security rules to ensure data protection:

- Users can only access their own data
- Messages are private between participants
- Resources respect sharing permissions
- Role-based access control throughout
- Real-time security with Firestore rules

## 📱 Sample Data

The application includes a seeding utility to populate your database with sample data:

```javascript
// In browser console or seed script
import { seedFirebase } from './src/utils/seedFirebase';
seedFirebase();
```

### Test Accounts (after seeding):
- **Admin**: `admin@mentormatrix.com` / `admin123`
- **Faculty**: `faculty1@mentormatrix.com` / `faculty123`
- **Student**: `student1@mentormatrix.com` / `student123`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Commit your changes: `git commit -m 'Add feature'`
5. Push to the branch: `git push origin feature-name`
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the existing issues in the repository
2. Create a new issue with detailed description
3. Contact the development team

## 🔮 Future Enhancements

- Video call integration
- Mobile app development
- Advanced analytics and reporting
- Integration with learning management systems
- AI-powered mentor-student matching
- Calendar integration
- Push notifications
- Advanced file sharing

## 🔄 Migration from MongoDB

This project has been migrated from MongoDB/Express to Firebase. The old backend has been removed in favor of Firebase's serverless architecture for better scalability and real-time capabilities.

### Key Benefits of Firebase Migration:
- **Real-time Updates**: Live data synchronization
- **Serverless**: No backend maintenance required
- **Scalability**: Automatic scaling
- **Security**: Built-in security rules
- **File Storage**: Integrated file management
- **Authentication**: Comprehensive auth system

---

**Mentor Matrix** - Empowering education through meaningful mentorship connections with real-time collaboration.