const Isp = require("../models/isp.model");
const Branch = require("../models/branch.model");
const User = require("../models/user.model");
const Subscriber = require("../models/subscriber.model");

// GET ALL ISPs
exports.getAll = async (req, res) => {
  try {
    const isps = await Isp.findAll();
    res.json(isps);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET ISP BY ID
exports.getById = async (req, res) => {
  try {
    const isp = await Isp.findByPk(req.params.id);
    if (!isp) return res.status(404).json({ message: "ISP not found" });
    res.json(isp);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET ISP DETAILS WITH RELATED DATA
exports.getDetails = async (req, res) => {
  try {
    const ispId = req.params.id;

    // Get ISP data
    const isp = await Isp.findByPk(ispId);
    if (!isp) {
      return res.status(404).json({ message: "ISP not found" });
    }

    // Get all branches for this ISP
    const branches = await Branch.findAll({
      where: { isp_id: ispId }
    });

    // Get all users for this ISP
    const users = await User.findAll({
      where: { isp_id: ispId }
    });

    // Get subscriber count for this ISP
    const subscriberCount = await Subscriber.count({
      where: { isp_id: ispId }
    });

    // Return all related data
    res.json({
      isp: isp,
      branches: branches,
      users: users,
      subscriberCount: subscriberCount
    });
  } catch (error) {
    console.error("Error fetching ISP details:", error);
    res.status(500).json({ 
      message: "Error fetching ISP details", 
      error: error.message 
    });
  }
};

// CREATE NEW ISP
exports.create = async (req, res) => {
  try {
    const newIsp = await Isp.create(req.body);
    res.status(201).json(newIsp);
  } catch (error) {
    // Check for unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ 
        message: "Company name already exists",
        error: error.message 
      });
    }
    res.status(500).json({ error: error.message });
  }
};

// UPDATE ISP
exports.update = async (req, res) => {
  try {
    const isp = await Isp.findByPk(req.params.id);
    if (!isp) return res.status(404).json({ message: "ISP not found" });

    await isp.update(req.body);
    res.json(isp);
  } catch (error) {
    // Check for unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ 
        message: "Company name already exists",
        error: error.message 
      });
    }
    res.status(500).json({ error: error.message });
  }
};

// DELETE ISP
exports.remove = async (req, res) => {
  try {
    const isp = await Isp.findByPk(req.params.id);
    if (!isp) return res.status(404).json({ message: "ISP not found" });

    // Check if ISP has related branches
    const branchCount = await Branch.count({
      where: { isp_id: req.params.id }
    });

    if (branchCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete ISP. It has ${branchCount} associated branch(es). Please delete or reassign branches first.`
      });
    }

    // Check if ISP has related users
    const userCount = await User.count({
      where: { isp_id: req.params.id }
    });

    if (userCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete ISP. It has ${userCount} associated user(s). Please delete or reassign users first.`
      });
    }

    await isp.destroy();
    res.json({ message: "ISP deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};