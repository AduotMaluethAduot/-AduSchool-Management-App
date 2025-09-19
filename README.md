# AduSchool Management System

A comprehensive school management system built with Node.js, Express, React, and PostgreSQL. This system helps schools manage students, classes, attendance, fees, and generate reports efficiently.

## 🚀 Features

### Student Management
- ✅ Student registration and profile management
- ✅ Student status tracking (Active, Inactive, Graduated, etc.)
- ✅ Guardian/Parent information management
- ✅ Student search and filtering
- ✅ Detailed student profiles with attendance and fee history

### Class Management
- ✅ Class creation and management
- ✅ Teacher assignment to classes
- ✅ Student enrollment in classes
- ✅ Class capacity management
- ✅ Grade and section organization

### Attendance Tracking
- ✅ Daily attendance marking
- ✅ Bulk attendance entry for entire classes
- ✅ Attendance status types (Present, Absent, Late, Excused)
- ✅ Attendance reports and statistics
- ✅ Historical attendance tracking

### Fee Management
- ✅ Fee structure configuration
- ✅ Fee collection tracking
- ✅ Payment recording and history
- ✅ Overdue fee notifications
- ✅ Fee reports and analytics

### Reporting System
- ✅ Dashboard with key metrics
- ✅ Attendance reports
- ✅ Fee collection reports
- ✅ Student performance reports
- ✅ Class performance analytics
- ✅ Monthly summary reports

### User Management
- ✅ Role-based access control (Admin, Teacher, Staff)
- ✅ Secure authentication with JWT
- ✅ User profile management
- ✅ Password management

## 🛠 Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Prisma** - Database ORM
- **PostgreSQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Winston** - Logging
- **Nodemailer** - Email notifications

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Axios** - HTTP client
- **Context API** - State management

### Development & Deployment
- **Docker** - Containerization
- **ESLint** - Code linting
- **Prettier** - Code formatting

## 📁 Project Structure

```
aduschool/
├─ backend/                 # Server-side application
│  ├─ src/
│  │  ├─ controllers/       # Route handlers
│  │  ├─ routes/           # API routes
│  │  ├─ middlewares/      # Custom middleware
│  │  ├─ services/         # Business logic
│  │  ├─ utils/            # Utility functions
│  │  └─ prisma/           # Database client
│  ├─ prisma/              # Database schema & migrations
│  └─ package.json
│
├─ frontend/               # Client-side application
│  ├─ src/
│  │  ├─ components/       # Reusable UI components
│  │  ├─ pages/           # Page components
│  │  ├─ context/         # React contexts
│  │  ├─ hooks/           # Custom hooks
│  │  └─ utils/           # Utility functions
│  └─ package.json
│
├─ docker-compose.yml      # Docker services configuration
└─ README.md              # Project documentation
```

## 🚦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v13 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd aduschool
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Set up environment variables
   cp .env.example .env
   # Edit .env with your database credentials and other settings
   
   # Set up database
   npx prisma migrate dev
   npx prisma generate
   npx prisma db seed
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Start Development Servers**
   
   Backend (Terminal 1):
   ```bash
   cd backend
   npm run dev
   ```
   
   Frontend (Terminal 2):
   ```bash
   cd frontend
   npm run dev
   ```

5. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Using Docker

For a quick setup with Docker:

```bash
# Clone and navigate to project
git clone <repository-url>
cd aduschool

# Start all services
docker-compose up -d

# The application will be available at:
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
# Database: localhost:5432
```

## 🔐 Default Login Credentials

After seeding the database, you can use these credentials:

**Administrator:**
- Email: admin@aduschool.com
- Password: admin123

**Teacher:**
- Email: john.smith@aduschool.com
- Password: teacher123

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get current user profile
- `POST /api/auth/logout` - User logout

### Student Management
- `GET /api/students` - Get all students
- `POST /api/students` - Create new student
- `GET /api/students/:id` - Get student by ID
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student

### Class Management
- `GET /api/classes` - Get all classes
- `POST /api/classes` - Create new class
- `GET /api/classes/:id` - Get class by ID
- `PUT /api/classes/:id` - Update class
- `DELETE /api/classes/:id` - Delete class

### Attendance Management
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance` - Mark attendance
- `POST /api/attendance/class` - Mark class attendance
- `GET /api/attendance/student/:id` - Get student attendance

### Fee Management
- `GET /api/fees` - Get fee records
- `POST /api/fees` - Create fee record
- `POST /api/fees/payment` - Record payment
- `GET /api/fees/student/:id` - Get student fees

### Reports
- `GET /api/reports/dashboard` - Dashboard statistics
- `GET /api/reports/attendance` - Attendance reports
- `GET /api/reports/fee-collection` - Fee collection reports

## 🎯 Key Features Demo

1. **Dashboard Overview** - Real-time statistics and quick actions
2. **Student Management** - Complete CRUD operations with search and filtering
3. **Attendance Tracking** - Intuitive interface for marking daily attendance
4. **Fee Management** - Track payments and generate fee reports
5. **Responsive Design** - Works seamlessly on desktop and mobile devices

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/aduschool_db
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=1h
FRONTEND_URL=http://localhost:3000
```

**Frontend (.env)**
```
REACT_APP_API_URL=http://localhost:5000/api
```

## 📈 Development

### Database Migrations
```bash
# Create new migration
npx prisma migrate dev --name migration-name

# Apply migrations
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset
```

### Code Quality
```bash
# Backend linting
cd backend && npm run lint

# Frontend linting
cd frontend && npm run lint

# Format code
npm run format
```

## 🚀 Production Deployment

1. **Build the frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Set production environment variables**

3. **Deploy using Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Email: support@aduschool.com

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
  - Student management
  - Class management
  - Attendance tracking
  - Fee management
  - Basic reporting
  - User authentication

---

**Built with ❤️ for educational institutions**