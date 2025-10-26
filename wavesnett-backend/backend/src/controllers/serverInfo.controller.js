const os = require("os");
const { execSync } = require("child_process");
const mysql = require("mysql2/promise");
const ServerInfo = require("../models/serverInfo.model");
const fs = require("fs");

const getServerInfo = async (req, res) => {
  try {
    // 🧠 Memory info
    const usedMem = Math.round((os.totalmem() - os.freemem()) / (1024 * 1024));
    const totalMem = Math.round(os.totalmem() / (1024 * 1024));
    const memory = `${usedMem}MB used / ${totalMem}MB total`;

    // 🧠 CPU info
    const cpuInfo = os.cpus()[0].model;

    // 🧠 Disk info (cross-platform)
    let storage = "N/A";
    try {
      if (process.platform === "win32") {
        // Windows: use wmic
        const output = execSync(
          'wmic logicaldisk get size,freespace,caption'
        )
          .toString()
          .split("\n")[1]
          .trim()
          .split(/\s+/);
        if (output.length >= 3) {
          const free = (parseInt(output[1]) / (1024 * 1024 * 1024)).toFixed(1);
          const total = (parseInt(output[2]) / (1024 * 1024 * 1024)).toFixed(1);
          storage = `${(total - free).toFixed(1)}GB used / ${total}GB total`;
        }
      } else {
        // Linux/macOS: use df
        storage = execSync(
          "df -h / | awk 'NR==2 {print $3\" used / \"$2\" total\"}'"
        )
          .toString()
          .trim();
      }
    } catch {
      storage = "Unavailable";
    }

    // 🧠 MySQL version
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });
    const [rows] = await connection.query("SELECT VERSION() AS version");
    const mysqlVersion = rows[0].version;
    await connection.end();

    // 🧠 System timezone
    const mysqlTimezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown";

    // 🧠 Combine all
    const info = {
      server_ip_dns: os.hostname(),
      hardware_id: os.machine ? os.machine() : os.arch(),
      php_version: "N/A",
      mysql_version: mysqlVersion,
      radius_status: "Active",
      cron_status: "Active",
      date_time: new Date(),
      mysql_timezone: mysqlTimezone,
      storage,
      memory,
      cpu_info: cpuInfo,
    };

    // 🧠 Store in DB (optional)
    await ServerInfo.create(info);

    res.json({
      success: true,
      data: info,
    });
  } catch (error) {
    console.error("❌ Error fetching server info:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getServerInfo };
