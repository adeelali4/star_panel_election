const { Sequelize, Op } = require('sequelize');
const dbConfig = require('../config/dbConfig');

const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {
  host: dbConfig.host,
  dialect: dbConfig.dialect,
  define: {
    timestamps: true,
  },
  pool: {
    max: 20,          // Increased for higher concurrency
    min: 5,           // Maintain a minimum to reduce latency during traffic spikes
    acquire: 60000,   // Give more time to acquire a connection (60 seconds)
    idle: 15000,      // Keep idle connections for 15 seconds (reduces churn)
    evict: 10000,     // Time interval (ms) after which idle connections are removed
  },
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
  logging: false,
});

const db = {};

sequelize.authenticate()
  .then(() => console.log("Database connected successfully"))
  .catch((err) => console.error("Error connecting to the database:", err));

// 1. Core/Independent Tables (no foreign keys)
db.Role = require('./Role')(sequelize, Sequelize.DataTypes);
db.Organization = require('./Organization')(sequelize, Sequelize.DataTypes);
db.Menu = require('./Menu')(sequelize, Sequelize.DataTypes);
db.Ward = require('./Ward')(sequelize, Sequelize.DataTypes);

// 2. User (depends on Role, Organization)
db.User = require('./User')(sequelize, Sequelize.DataTypes);

// 3. UserWard (junction table for User and Ward many-to-many)
db.UserWard = require('./UserWard')(sequelize, Sequelize.DataTypes);

// 4. Voter (depends on Ward)
db.Voter = require('./Voter')(sequelize, Sequelize.DataTypes);

// 5. VoterCast (depends on Voter and User)
db.VoterCast = require('./VoterCast')(sequelize, Sequelize.DataTypes);

// 21. Media (can reference any entity)
db.Media = require('./Media')(sequelize, Sequelize.DataTypes);

db.Role.hasOne(db.User, {foreignKey: 'roleId'});
db.User.belongsTo(db.Role, {foreignKey: 'roleId'});

db.Organization.hasOne(db.User, {foreignKey: 'organizationId'});
db.User.belongsTo(db.Organization, {foreignKey: 'organizationId'});

db.User.hasMany(db.Media, {foreignKey: 'referenceID', constraints: false, scope: {entityType: 'User'} });
db.Media.belongsTo(db.User, {foreignKey: 'referenceID', constraints: false});

db.User.belongsToMany(db.Ward, { through: db.UserWard, foreignKey: 'userId', otherKey: 'wardId' });
db.Ward.belongsToMany(db.User, { through: db.UserWard, foreignKey: 'wardId', otherKey: 'userId' });

db.Ward.hasMany(db.Voter, { foreignKey: 'wardId' });
db.Voter.belongsTo(db.Ward, { foreignKey: 'wardId' });

db.Voter.hasOne(db.VoterCast, { foreignKey: 'voterId' });
db.VoterCast.belongsTo(db.Voter, { foreignKey: 'voterId' });

db.User.hasMany(db.VoterCast, { foreignKey: 'castedBy', as: 'voterCasts' });
db.VoterCast.belongsTo(db.User, { foreignKey: 'castedBy', as: 'castedByUser' });

db.Role.belongsToMany(db.Menu, {through: "RoleMenu"});
db.Menu.belongsToMany(db.Role, {through: "RoleMenu"});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;