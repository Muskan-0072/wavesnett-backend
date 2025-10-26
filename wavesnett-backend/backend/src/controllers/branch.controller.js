const Branch = require("../models/branch.model");
const User = require("../models/user.model"); // Import User model
const Subscriber = require("../models/subscriber.model"); // Import Subscriber model

exports.getAll = async (req, res) => {
  try {
    const branches = await Branch.findAll({
      order: [['created_at', 'ASC']]
    });
    res.json(branches);
  } catch (error) {
    console.error('Error fetching branches:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const branch = await Branch.findByPk(req.params.id);
    if (!branch) {
      return res.status(404).json({ message: "Branch not found" });
    }
    res.json(branch);
  } catch (error) {
    console.error('Error fetching branch:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { isp_id, name, description, created_by } = req.body;

    // Validation
    if (!isp_id) {
      return res.status(400).json({ message: "ISP ID is required" });
    }
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: "Branch name is required" });
    }

    // Check if branch name already exists for this ISP
    const existingBranch = await Branch.findOne({
      where: {
        isp_id: isp_id,
        name: name
      }
    });

    if (existingBranch) {
      return res.status(400).json({ 
        message: "A branch with this name already exists for this ISP" 
      });
    }

    const newBranch = await Branch.create({
      isp_id,
      name: name.trim(),
      description: description ? description.trim() : null,
      created_by: created_by || null,
      created_at: new Date(),
      updated_at: new Date()
    });

    res.status(201).json({
      message: "Branch created successfully",
      data: newBranch
    });
  } catch (error) {
    console.error('Error creating branch:', error);
    res.status(500).json({ 
      error: error.message,
      message: "Failed to create branch"
    });
  }
};

exports.update = async (req, res) => {
  try {
    const { isp_id, name, description, updated_by } = req.body;

    const branch = await Branch.findByPk(req.params.id);
    if (!branch) {
      return res.status(404).json({ message: "Branch not found" });
    }

    // Validation
    if (!isp_id) {
      return res.status(400).json({ message: "ISP ID is required" });
    }
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: "Branch name is required" });
    }

    // Check if branch name already exists for this ISP (excluding current branch)
    const existingBranch = await Branch.findOne({
      where: {
        isp_id: isp_id,
        name: name,
        id: { [require('sequelize').Op.ne]: req.params.id }
      }
    });

    if (existingBranch) {
      return res.status(400).json({ 
        message: "A branch with this name already exists for this ISP" 
      });
    }

    await branch.update({
      isp_id,
      name: name.trim(),
      description: description ? description.trim() : null,
      updated_by: updated_by || null,
      updated_at: new Date()
    });

    res.json({
      message: "Branch updated successfully",
      data: branch
    });
  } catch (error) {
    console.error('Error updating branch:', error);
    res.status(500).json({ 
      error: error.message,
      message: "Failed to update branch"
    });
  }
};

exports.remove = async (req, res) => {
  try {
    const branch = await Branch.findByPk(req.params.id);
    if (!branch) {
      return res.status(404).json({ message: "Branch not found" });
    }

    // Check if branch has associated users
    const userCount = await User.count({
      where: {
        isp_id: branch.isp_id,
        branch_id: branch.id
      }
    });

    // Check if branch has associated subscribers
    const subscriberCount = await Subscriber.count({
      where: {
        isp_id: branch.isp_id,
        branch_id: branch.id
      }
    });

    if (userCount > 0 || subscriberCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete branch. It has ${userCount} user(s) and ${subscriberCount} subscriber(s) associated with it. Use force delete to remove the branch and all associations.`,
        userCount,
        subscriberCount
      });
    }

    await branch.destroy();
    
    res.json({ 
      message: "Branch deleted successfully"
    });
  } catch (error) {
    console.error('Error deleting branch:', error);
    res.status(500).json({ 
      error: error.message,
      message: "Failed to delete branch"
    });
  }
};

exports.forceRemove = async (req, res) => {
  try {
    const branch = await Branch.findByPk(req.params.id);
    if (!branch) {
      return res.status(404).json({ message: "Branch not found" });
    }

    // Get counts before deletion for logging
    const userCount = await User.count({
      where: {
        isp_id: branch.isp_id,
        branch_id: branch.id
      }
    });

    const subscriberCount = await Subscriber.count({
      where: {
        isp_id: branch.isp_id,
        branch_id: branch.id
      }
    });

    // Update users - set branch_id to NULL
    await User.update(
      { branch_id: null, updated_at: new Date() },
      {
        where: {
          isp_id: branch.isp_id,
          branch_id: branch.id
        }
      }
    );

    // Update subscribers - set branch_id to NULL
    await Subscriber.update(
      { branch_id: null, updated_at: new Date() },
      {
        where: {
          isp_id: branch.isp_id,
          branch_id: branch.id
        }
      }
    );

    // Delete the branch
    await branch.destroy();
    
    res.json({ 
      message: "Branch force deleted successfully",
      details: {
        usersUpdated: userCount,
        subscribersUpdated: subscriberCount
      }
    });
  } catch (error) {
    console.error('Error force deleting branch:', error);
    res.status(500).json({ 
      error: error.message,
      message: "Failed to force delete branch"
    });
  }
};