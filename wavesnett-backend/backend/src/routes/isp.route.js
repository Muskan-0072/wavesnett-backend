const express = require("express");
const router = express.Router();
const controller = require("../controllers/isp.controller");

// Get all ISPs
router.get("/", controller.getAll);

// Get ISP details with related data (branches, users, subscribers)
router.get("/:id/details", controller.getDetails);

// Get single ISP by ID
router.get("/:id", controller.getById);

// Create new ISP
router.post("/", controller.create);

// Update ISP
router.put("/:id", controller.update);

// Delete ISP
router.delete("/:id", controller.remove);

module.exports = router;