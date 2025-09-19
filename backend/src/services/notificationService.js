// Notification Service
// Handles sending notifications (email, SMS, etc.)

const nodemailer = require('nodemailer');

class NotificationService {
  constructor() {
    // Configure email transporter
    this.emailTransporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });
  }

  // Send email notification
  async sendEmail(to, subject, html, text = null) {
    try {
      const mailOptions = {
        from: process.env.FROM_EMAIL,
        to,
        subject,
        html,
        text: text || this.extractTextFromHTML(html)
      };

      const result = await this.emailTransporter.sendMail(mailOptions);
      return result;
    } catch (error) {
      console.error('Email sending failed:', error);
      throw new Error('Failed to send email notification');
    }
  }

  // Send welcome email to new user
  async sendWelcomeEmail(userEmail, userName, tempPassword) {
    const subject = 'Welcome to AduSchool Management System';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to AduSchool Management System</h2>
        <p>Dear ${userName},</p>
        <p>Your account has been created successfully. Here are your login credentials:</p>
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Email:</strong> ${userEmail}</p>
          <p><strong>Temporary Password:</strong> ${tempPassword}</p>
        </div>
        <p style="color: #d32f2f;"><strong>Important:</strong> Please change your password after your first login for security purposes.</p>
        <p>You can access the system at: <a href="${process.env.FRONTEND_URL}">${process.env.FRONTEND_URL}</a></p>
        <p>If you have any questions, please contact the administrator.</p>
        <p>Best regards,<br>AduSchool Management Team</p>
      </div>
    `;

    return await this.sendEmail(userEmail, subject, html);
  }

  // Send fee reminder notification
  async sendFeeReminder(guardianEmail, studentName, feeAmount, dueDate) {
    const subject = `Fee Reminder - ${studentName}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Fee Payment Reminder</h2>
        <p>Dear Parent/Guardian,</p>
        <p>This is a reminder that the fee payment for <strong>${studentName}</strong> is due.</p>
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Student:</strong> ${studentName}</p>
          <p><strong>Amount Due:</strong> $${feeAmount}</p>
          <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
        </div>
        <p>Please ensure the payment is made before the due date to avoid any late fees.</p>
        <p>For payment inquiries, please contact the school office.</p>
        <p>Thank you for your cooperation.</p>
        <p>Best regards,<br>AduSchool Management Team</p>
      </div>
    `;

    return await this.sendEmail(guardianEmail, subject, html);
  }

  // Send attendance alert
  async sendAttendanceAlert(guardianEmail, studentName, date, status) {
    const subject = `Attendance Alert - ${studentName}`;
    const statusText = status === 'ABSENT' ? 'was absent' : 'arrived late';
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Attendance Alert</h2>
        <p>Dear Parent/Guardian,</p>
        <p>This is to inform you that <strong>${studentName}</strong> ${statusText} on ${new Date(date).toLocaleDateString()}.</p>
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Student:</strong> ${studentName}</p>
          <p><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</p>
          <p><strong>Status:</strong> ${status}</p>
        </div>
        <p>If this is unexpected, please contact the school for more information.</p>
        <p>Best regards,<br>AduSchool Management Team</p>
      </div>
    `;

    return await this.sendEmail(guardianEmail, subject, html);
  }

  // Send bulk notifications
  async sendBulkEmails(recipients, subject, html) {
    const results = [];
    
    for (const recipient of recipients) {
      try {
        const result = await this.sendEmail(recipient, subject, html);
        results.push({ email: recipient, status: 'sent', result });
      } catch (error) {
        results.push({ email: recipient, status: 'failed', error: error.message });
      }
    }
    
    return results;
  }

  // Send class announcement
  async sendClassAnnouncement(classId, subject, message) {
    try {
      // This would typically fetch student guardians' emails from the database
      // For now, it's a placeholder implementation
      const guardianEmails = await this.getGuardianEmailsByClass(classId);
      
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Class Announcement</h2>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            ${message}
          </div>
          <p>Best regards,<br>AduSchool Management Team</p>
        </div>
      `;

      return await this.sendBulkEmails(guardianEmails, subject, html);
    } catch (error) {
      throw new Error('Failed to send class announcement');
    }
  }

  // Helper method to get guardian emails by class
  async getGuardianEmailsByClass(classId) {
    // This would typically query the database
    // Placeholder implementation
    const prisma = require('../prisma/client');
    
    const students = await prisma.student.findMany({
      where: { classId },
      include: {
        guardian: {
          select: { email: true }
        }
      }
    });
    
    return students.map(student => student.guardian.email).filter(email => email);
  }

  // Helper method to extract text from HTML
  extractTextFromHTML(html) {
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  // Send SMS notification (placeholder - would integrate with SMS service)
  async sendSMS(phoneNumber, message) {
    try {
      // Placeholder for SMS integration
      // You would integrate with services like Twilio, AWS SNS, etc.
      console.log(`SMS to ${phoneNumber}: ${message}`);
      return { status: 'sent', to: phoneNumber, message };
    } catch (error) {
      throw new Error('Failed to send SMS notification');
    }
  }

  // Send push notification (placeholder - would integrate with push service)
  async sendPushNotification(userId, title, body) {
    try {
      // Placeholder for push notification integration
      // You would integrate with services like Firebase Cloud Messaging
      console.log(`Push notification to user ${userId}: ${title} - ${body}`);
      return { status: 'sent', userId, title, body };
    } catch (error) {
      throw new Error('Failed to send push notification');
    }
  }
}

module.exports = new NotificationService();