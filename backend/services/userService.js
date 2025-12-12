const bcrypt = require("bcryptjs");
const { User, Role, Organization, Ward, UserWard } = require('../models');
const { Op } = require("sequelize");

class UserService {
  static async getAllUser() {
    return await User.findAll({
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Role,
        },
        {
          model: Organization
        },
        {
          model: Ward,
          through: { attributes: [] }
        }
      ]
    });
  }


  static async getUserByRoleId(roleId) {
    return await User.findAll({
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Role,
          where: { id: roleId }
        },
        {
          model: Organization
        },
        {
          model: Ward,
          through: { attributes: [] }
        }
      ]
    });
  }

  static async getUserByRoleName(name) {
    return await User.findAll({
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Role,
          where: { name }
        },
        {
          model: Organization
        },
        {
          model: Ward,
          through: { attributes: [] }
        }
      ]
    });
  }

  static async getUserById(id) {
    return await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Role,
        },
        {
          model: Organization
        },
        {
          model: Ward,
          through: { attributes: [] }
        }
      ]
    });
  }

  static async updateUser(id, data) {
    const { wardIds, ...userData } = data;
    
    // Update user basic data
    await User.update(userData, { where: { id } });

    // Handle ward assignment if wardIds is provided
    if (wardIds !== undefined) {
      // Delete existing ward assignments
      await UserWard.destroy({ where: { userId: id } });

      // Create new ward assignments
      if (Array.isArray(wardIds) && wardIds.length > 0) {
        const wardAssignments = wardIds.map(wardId => ({
          userId: id,
          wardId: wardId
        }));
        await UserWard.bulkCreate(wardAssignments);
      }
    }

    return true;
  }

  static async createUser(data) {
    const { wardIds, ...userData } = data;
    const hashedpassword = await bcrypt.hash(userData.password, 10);
    const user = await User.create({ ...userData, password: hashedpassword });

    // Assign wards if provided
    if (Array.isArray(wardIds) && wardIds.length > 0) {
      const wardAssignments = wardIds.map(wardId => ({
        userId: user.id,
        wardId: wardId
      }));
      await UserWard.bulkCreate(wardAssignments);
    }

    return user;
  }

  static async deleteUser(id) {
    return await User.destroy({ where: { id } });
  }

  static async suspendUser(userId, duration) {
    const suspendedUntil = new Date();
    suspendedUntil.setDate(suspendedUntil.getDate() + parseInt(duration));

    await User.update(
      { status: 'suspended', suspendedUntil },
      { where: { id: userId } }
    );

    return `User suspended until ${suspendedUntil}`;
  };

  static async reactivateUsers() {
    const now = new Date();

    return await User.update(
      { status: 'active', suspendedUntil: null },
      {
        where: {
          status: 'suspended',
          suspendedUntil: { [Op.lte]: now },
        },
      }
    );
  };

  static async updateStatus(userId) {
    const user = await UserService.getUserById(userId);

    if (!user) return "User not found";

    const newStatus = user.status === 'active' ? 'inactive' : 'active';

    await user.update({ status: newStatus });
    return newStatus;
  }

  static async changePassword(userId, oldPassword, newPassword) {
    // Get user with password
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    // Verify old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      throw new Error('Old password is incorrect');
    }

    // Hash new password and update
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.update(
      { password: hashedPassword },
      { where: { id: userId } }
    );

    return true;
  }

  static async adminChangePassword(userId, newPassword) {
    // Get user
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    // Hash new password and update
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.update(
      { password: hashedPassword },
      { where: { id: userId } }
    );

    return true;
  }
}

module.exports = UserService;