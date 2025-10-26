const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const ServerInfo = sequelize.define(
  "ServerInfo",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    server_ip_dns: DataTypes.STRING,
    hardware_id: DataTypes.STRING,
    php_version: DataTypes.STRING,
    mysql_version: DataTypes.STRING,
    radius_status: DataTypes.STRING,
    cron_status: DataTypes.STRING,
    date_time: DataTypes.DATE,
    mysql_timezone: DataTypes.STRING,
    storage: DataTypes.STRING,
    memory: DataTypes.STRING,
    cpu_info: DataTypes.STRING,
  },
  {
    tableName: "server_info",
    timestamps: false,
  }
);

module.exports = ServerInfo;
