// User Service
// Handles user-related business logic

const bcrypt = require('bcryptjs');
const prisma = require('../prisma/client');

const userService = {
  // Get all users with filtering and pagination
  getAllUsers: async (filters) => {
    try {
      const { page, limit, role, search } = filters;
      const skip = (page - 1) * limit;
      
      const where = {};
      
      if (role) {
        where.role = role;
      }
      
      if (search) {
        where.OR = [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ];
      }
      
      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: limit,
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            phone: true,
            status: true,
            createdAt: true,
            lastLogin: true
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.user.count({ where })
      ]);
      
      return {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw error;
    }
  },

  // Get user by ID
  getUserById: async (userId) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          phone: true,
          status: true,
          createdAt: true,
          lastLogin: true
        }
      });
      
      return user;
    } catch (error) {
      throw error;
    }
  },

  // Create new user
  createUser: async (userData) => {
    try {
      const { email, password, firstName, lastName, role, phone } = userData;
      
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      });
      
      if (existingUser) {
        throw new Error('User with this email already exists');
      }
      
      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      
      // Create user
      const newUser = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          password: hashedPassword,
          firstName,
          lastName,
          role,
          phone,
          status: 'ACTIVE'
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          phone: true,
          status: true,
          createdAt: true
        }
      });
      
      return newUser;
    } catch (error) {
      throw error;
    }
  },

  // Update user
  updateUser: async (userId, updateData) => {
    try {
      const { email, firstName, lastName, role, phone, status } = updateData;
      
      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { id: userId }
      });
      
      if (!existingUser) {
        throw new Error('User not found');
      }
      
      // If email is being updated, check for duplicates
      if (email && email.toLowerCase() !== existingUser.email) {
        const emailExists = await prisma.user.findUnique({
          where: { email: email.toLowerCase() }
        });
        
        if (emailExists) {
          throw new Error('User with this email already exists');
        }
      }
      
      const dataToUpdate = {};
      
      if (email) dataToUpdate.email = email.toLowerCase();
      if (firstName) dataToUpdate.firstName = firstName;
      if (lastName) dataToUpdate.lastName = lastName;
      if (role) dataToUpdate.role = role;
      if (phone) dataToUpdate.phone = phone;
      if (status) dataToUpdate.status = status;
      
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: dataToUpdate,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          phone: true,
          status: true,
          createdAt: true,
          updatedAt: true
        }
      });
      
      return updatedUser;
    } catch (error) {
      throw error;
    }
  },

  // Delete user
  deleteUser: async (userId) => {
    try {
      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });
      
      if (!user) {
        throw new Error('User not found');
      }
      
      // Check if user is associated with any classes (if teacher)
      if (user.role === 'TEACHER') {
        const classCount = await prisma.class.count({
          where: { teacherId: userId }
        });
        
        if (classCount > 0) {
          throw new Error('Cannot delete teacher with assigned classes');
        }
      }
      
      await prisma.user.delete({
        where: { id: userId }
      });
      
      return { message: 'User deleted successfully' };
    } catch (error) {
      throw error;
    }
  },

  // Update password
  updatePassword: async (userId, currentPassword, newPassword) => {
    try {
      // Find user
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });
      
      if (!user) {
        throw new Error('User not found');
      }
      
      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      
      if (!isCurrentPasswordValid) {
        throw new Error('Current password is incorrect');
      }
      
      // Hash new password
      const saltRounds = 12;
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);
      
      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: { password: hashedNewPassword }
      });
      
      return { message: 'Password updated successfully' };
    } catch (error) {
      throw error;
    }
  },

  // Get users by role
  getUsersByRole: async (role) => {
    try {
      const users = await prisma.user.findMany({
        where: { 
          role: role.toUpperCase(),
          status: 'ACTIVE'
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          phone: true
        },
        orderBy: { firstName: 'asc' }
      });
      
      return users;
    } catch (error) {
      throw error;
    }
  }
};

module.exports = userService;