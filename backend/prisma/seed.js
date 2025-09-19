// Database Seed Script
// Populates the database with initial data for development and testing

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    // Create admin user
    console.log('👤 Creating admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@aduschool.com' },
      update: {},
      create: {
        email: 'admin@aduschool.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN',
        phone: '+1234567890',
        status: 'ACTIVE'
      }
    });

    // Create sample teachers
    console.log('👨‍🏫 Creating sample teachers...');
    const teachers = [
      {
        email: 'john.smith@aduschool.com',
        firstName: 'John',
        lastName: 'Smith',
        phone: '+1234567891'
      },
      {
        email: 'mary.johnson@aduschool.com',
        firstName: 'Mary',
        lastName: 'Johnson',
        phone: '+1234567892'
      },
      {
        email: 'david.brown@aduschool.com',
        firstName: 'David',
        lastName: 'Brown',
        phone: '+1234567893'
      }
    ];

    const createdTeachers = [];
    for (const teacher of teachers) {
      const teacherPassword = await bcrypt.hash('teacher123', 12);
      const createdTeacher = await prisma.user.upsert({
        where: { email: teacher.email },
        update: {},
        create: {
          ...teacher,
          password: teacherPassword,
          role: 'TEACHER',
          status: 'ACTIVE'
        }
      });
      createdTeachers.push(createdTeacher);
    }

    // Create sample classes
    console.log('🏫 Creating sample classes...');
    const classes = [
      { name: 'Class A', grade: 'Grade 1', section: 'A', teacherId: createdTeachers[0].id },
      { name: 'Class B', grade: 'Grade 1', section: 'B', teacherId: createdTeachers[1].id },
      { name: 'Class A', grade: 'Grade 2', section: 'A', teacherId: createdTeachers[2].id },
      { name: 'Class A', grade: 'Grade 3', section: 'A', teacherId: createdTeachers[0].id }
    ];

    const createdClasses = [];
    for (const classData of classes) {
      const createdClass = await prisma.class.upsert({
        where: { 
          name_grade_section: {
            name: classData.name,
            grade: classData.grade,
            section: classData.section
          }
        },
        update: {},
        create: classData
      });
      createdClasses.push(createdClass);
    }

    // Create sample guardians
    console.log('👪 Creating sample guardians...');
    const guardians = [
      {
        firstName: 'Robert',
        lastName: 'Williams',
        email: 'robert.williams@email.com',
        phone: '+1234567894',
        relationship: 'Father',
        address: '123 Main Street, City, State'
      },
      {
        firstName: 'Sarah',
        lastName: 'Davis',
        email: 'sarah.davis@email.com',
        phone: '+1234567895',
        relationship: 'Mother',
        address: '456 Oak Avenue, City, State'
      },
      {
        firstName: 'Michael',
        lastName: 'Wilson',
        email: 'michael.wilson@email.com',
        phone: '+1234567896',
        relationship: 'Father',
        address: '789 Pine Road, City, State'
      },
      {
        firstName: 'Lisa',
        lastName: 'Anderson',
        email: 'lisa.anderson@email.com',
        phone: '+1234567897',
        relationship: 'Mother',
        address: '321 Elm Street, City, State'
      }
    ];

    const createdGuardians = [];
    for (const guardian of guardians) {
      const createdGuardian = await prisma.guardian.create({
        data: guardian
      });
      createdGuardians.push(createdGuardian);
    }

    // Create sample students
    console.log('👨‍🎓 Creating sample students...');
    const students = [
      {
        studentId: 'STU001',
        firstName: 'Alice',
        lastName: 'Williams',
        email: 'alice.williams@student.aduschool.com',
        dateOfBirth: new Date('2015-03-15'),
        classId: createdClasses[0].id,
        guardianId: createdGuardians[0].id,
        address: '123 Main Street, City, State'
      },
      {
        studentId: 'STU002',
        firstName: 'Bob',
        lastName: 'Davis',
        email: 'bob.davis@student.aduschool.com',
        dateOfBirth: new Date('2015-07-22'),
        classId: createdClasses[0].id,
        guardianId: createdGuardians[1].id,
        address: '456 Oak Avenue, City, State'
      },
      {
        studentId: 'STU003',
        firstName: 'Charlie',
        lastName: 'Wilson',
        email: 'charlie.wilson@student.aduschool.com',
        dateOfBirth: new Date('2014-11-08'),
        classId: createdClasses[1].id,
        guardianId: createdGuardians[2].id,
        address: '789 Pine Road, City, State'
      },
      {
        studentId: 'STU004',
        firstName: 'Diana',
        lastName: 'Anderson',
        email: 'diana.anderson@student.aduschool.com',
        dateOfBirth: new Date('2014-05-30'),
        classId: createdClasses[2].id,
        guardianId: createdGuardians[3].id,
        address: '321 Elm Street, City, State'
      }
    ];

    const createdStudents = [];
    for (const student of students) {
      const createdStudent = await prisma.student.upsert({
        where: { studentId: student.studentId },
        update: {},
        create: student
      });
      createdStudents.push(createdStudent);
    }

    // Create sample subjects
    console.log('📚 Creating sample subjects...');
    const subjects = [
      { name: 'Mathematics', code: 'MATH101', classId: createdClasses[0].id },
      { name: 'English', code: 'ENG101', classId: createdClasses[0].id },
      { name: 'Science', code: 'SCI101', classId: createdClasses[0].id },
      { name: 'Mathematics', code: 'MATH102', classId: createdClasses[1].id },
      { name: 'English', code: 'ENG102', classId: createdClasses[1].id }
    ];

    for (const subject of subjects) {
      await prisma.subject.upsert({
        where: { code: subject.code },
        update: {},
        create: subject
      });
    }

    // Create sample fee records
    console.log('💰 Creating sample fee records...');
    const currentYear = new Date().getFullYear().toString();
    
    for (const student of createdStudents) {
      // Tuition fee
      await prisma.feeRecord.create({
        data: {
          studentId: student.id,
          feeType: 'TUITION',
          amount: 500.00,
          dueDate: new Date(currentYear + '-01-31'),
          academicYear: currentYear,
          description: 'Monthly tuition fee'
        }
      });

      // Registration fee
      await prisma.feeRecord.create({
        data: {
          studentId: student.id,
          feeType: 'REGISTRATION',
          amount: 100.00,
          dueDate: new Date(currentYear + '-01-15'),
          academicYear: currentYear,
          description: 'Annual registration fee'
        }
      });
    }

    // Create sample attendance records
    console.log('📅 Creating sample attendance records...');
    const today = new Date();
    const pastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    for (const student of createdStudents) {
      for (let i = 0; i < 7; i++) {
        const attendanceDate = new Date(pastWeek.getTime() + i * 24 * 60 * 60 * 1000);
        // Skip weekends
        if (attendanceDate.getDay() !== 0 && attendanceDate.getDay() !== 6) {
          const statuses = ['PRESENT', 'PRESENT', 'PRESENT', 'LATE', 'ABSENT'];
          const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
          
          await prisma.attendance.create({
            data: {
              studentId: student.id,
              date: attendanceDate,
              status: randomStatus,
              remarks: randomStatus === 'ABSENT' ? 'Sick' : null
            }
          });
        }
      }
    }

    console.log('✅ Database seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`   - 1 Admin user created`);
    console.log(`   - ${createdTeachers.length} Teachers created`);
    console.log(`   - ${createdClasses.length} Classes created`);
    console.log(`   - ${createdGuardians.length} Guardians created`);
    console.log(`   - ${createdStudents.length} Students created`);
    console.log('');
    console.log('🔑 Login credentials:');
    console.log('   Admin: admin@aduschool.com / admin123');
    console.log('   Teacher: john.smith@aduschool.com / teacher123');

  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });