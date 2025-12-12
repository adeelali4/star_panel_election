require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Role, Organization, User, Ward } = require('../models');

async function initializeProject() {
  try {
    console.log('Starting project initialization...');

    // Drop all tables and recreate
    await sequelize.sync({ force: true });
    console.log('Database dropped and recreated successfully');

    // Create roles
    const roles = [
      { name: 'SUPER_ADMIN', description: 'Super Administrator with full system access' },
      { name: 'ADMIN', description: 'Administrator with organization-level access' },
      { name: 'WARD', description: 'Ward level user with limited access' },
      { name: 'MEMBER', description: 'Member with basic access' }
    ];

    console.log('Creating roles...');
    const createdRoles = [];
    for (const roleData of roles) {
      const [role] = await Role.findOrCreate({
        where: { name: roleData.name },
        defaults: roleData
      });
      createdRoles.push(role);
      console.log(`Role created: ${role.name}`);
    }

    // Create organization
    console.log('Creating organization...');
    const [organization] = await Organization.findOrCreate({
      where: { name: 'Star Panel' },
      defaults: {
        name: 'Star Panel',
        description: 'Star Panel Election Management System',
        email: 'info@starpanel.com',
        contact: '+92-300-0000000',
        status: 'active'
      }
    });
    console.log(`Organization created: ${organization.name}`);

    // Create wards (12 wards x 2 genders = 24 wards)
    console.log('Creating wards...');
    const wards = [];
    const genders = ['Male', 'Female'];
    
    for (let i = 1; i <= 12; i++) {
      for (const gender of genders) {
        const wardCode = `W${i}-${gender.charAt(0)}`;
        const wardName = `Ward ${i} - ${gender}`;
        
        const [ward] = await Ward.findOrCreate({
          where: { code: wardCode },
          defaults: {
            wardName: wardName,
            code: wardCode,
            description: `Ward number ${i} for ${gender} voters`,
            status: 'active'
          }
        });
        wards.push(ward);
        console.log(`Ward created: ${ward.wardName} (${ward.code})`);
      }
    }
    console.log(`Total ${wards.length} wards created`);

    // Find SUPER_ADMIN role
    const superAdminRole = createdRoles.find(r => r.name === 'SUPER_ADMIN');

    // Create super admin user
    console.log('Creating super admin user...');
    const hashedPassword = await bcrypt.hash('superadmin', 10);
    
    const [user] = await User.findOrCreate({
      where: { email: 'superadmin@master.com' },
      defaults: {
        firstName: 'Super',
        lastName: 'Admin',
        email: 'superadmin@master.com',
        password: hashedPassword,
        roleId: superAdminRole.id,
        organizationId: organization.id,
        status: 'active'
      }
    });

    console.log(`Super admin user created: ${user.email}`);
    console.log('\n========================================');
    console.log('Project initialization completed successfully!');
    console.log('========================================');
    console.log('Login credentials:');
    console.log('Email: superadmin@master.com');
    console.log('Password: superadmin');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error initializing project:', error);
    process.exit(1);
  }
}

// Run initialization
initializeProject();
