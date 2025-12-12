module.exports = (sequelize, DataTypes) => {
  const UserWard = sequelize.define('user_wards', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    wardId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'wards',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
  });

  return UserWard;
};
