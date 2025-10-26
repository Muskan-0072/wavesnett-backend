const Subscriber = require("../models/subscriber.model");

// GET ALL Subscribers
exports.getAll = async (req, res) => {
  try {
    const subscribers = await Subscriber.findAll();
    res.json(subscribers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET Subscriber BY ID
exports.getById = async (req, res) => {
  try {
    const subscriber = await Subscriber.findByPk(req.params.id);
    if (!subscriber) return res.status(404).json({ message: "Not found" });
    res.json(subscriber);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// CREATE NEW Subscriber
exports.create = async (req, res) => {
  try {
    const newSubscriber = await Subscriber.create(req.body);
    res.status(201).json(newSubscriber);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE Subscriber
exports.update = async (req, res) => {
  try {
    const subscriber = await Subscriber.findByPk(req.params.id);
    if (!subscriber) return res.status(404).json({ message: "Not found" });

    await subscriber.update(req.body);
    res.json(subscriber);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE Subscriber
exports.remove = async (req, res) => {
  try {
    const subscriber = await Subscriber.findByPk(req.params.id);
    if (!subscriber) return res.status(404).json({ message: "Not found" });

    await subscriber.destroy();
    res.json({ message: "Deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
