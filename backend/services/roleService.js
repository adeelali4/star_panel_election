const { Role } = require('../models');

class RoleService {
  static async getAllRole() {
    return await Role.findAll();
  }

  static async getRoleById(id) {
    return await Role.findByPk(id);
  }

  static async createRole(data) {
    return await Role.create(data);
  }

  static async updateRole(id, data) {
    return await Role.update(data, { where: { id } });
  }

  static async deleteRole(id) {
    return await Role.destroy({ where: { id } });
  }

  static async updateStatus(roleId) {
    const role = await Role.findByPk(roleId);
    if (!role) return "Role not found";
    const newStatus = role.status === 'active' ? 'inactive' : 'active';
    await role.update({ status: newStatus });
    return newStatus;
  }
}

module.exports = RoleService;
