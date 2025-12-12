module.exports = (sequelize, DataTypes) => {
  const Media = sequelize.define('media', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    referenceID: {
      type: DataTypes.INTEGER
    },
    entityType: {
      type: DataTypes.STRING
    },
    fileType: {
      type: DataTypes.STRING
    },
    filePath: {
      type: DataTypes.STRING
    },
    fileName: {
      type: DataTypes.STRING
    }
  });

  return Media;
};
  