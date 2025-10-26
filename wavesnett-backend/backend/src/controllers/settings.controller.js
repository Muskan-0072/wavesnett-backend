const Setting = require("../models/settings.model");

// GET ALL SETTINGS
exports.getAll = async (req, res) => {
  try {
    const settings = await Setting.findAll();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET SETTING BY ID
exports.getById = async (req, res) => {
  try {
    const setting = await Setting.findByPk(req.params.id);
    if (!setting) return res.status(404).json({ message: "Setting not found" });
    res.json(setting);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// CREATE NEW SETTING
exports.create = async (req, res) => {
  try {
    const newSetting = await Setting.create(req.body);
    res.status(201).json(newSetting);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE SETTING
exports.update = async (req, res) => {
  try {
    const setting = await Setting.findByPk(req.params.id);
    if (!setting) return res.status(404).json({ message: "Setting not found" });

    await setting.update(req.body);
    res.json(setting);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE SETTING
exports.remove = async (req, res) => {
  try {
    const setting = await Setting.findByPk(req.params.id);
    if (!setting) return res.status(404).json({ message: "Setting not found" });

    await setting.destroy();
    res.json({ message: "Setting deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
