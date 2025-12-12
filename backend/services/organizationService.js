const { Organization } = require('../models');

class OrganizationService {
  static async getAllOrganization() {
    return await Organization.findAll();
  }

  static async getOrganizationById(id) {
    return await Organization.findByPk(id);
  }

  static async createOrganization(data) {
    try {
      const organization = await Organization.create(data);
      return organization;
    } catch (error) {
      throw error;
    }
  }

  static async updateOrganization(id, data) {
    return await Organization.update(data, { where: { id } });
  }

  static async deleteOrganization(id) {
    return await Organization.destroy({ where: { id } });
  }

  static async updateStatus(organizationId) {
    const organization = await Organization.findByPk(organizationId);
    if (!organization) return "Organization not found";
    const newStatus = organization.status === 'active' ? 'inactive' : 'active';
    await organization.update({ status: newStatus });
    return newStatus;
  }
}

module.exports = OrganizationService;
