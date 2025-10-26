const express = require("express");
const router = express.Router();
const controller = require("../controllers/branch.controller");

router.get("/", controller.getAll);
router.get("/:id", controller.getById);
router.post("/", controller.create);
router.put("/:id", controller.update);
router.delete("/:id", controller.remove);
router.delete("/:id/force", controller.forceRemove); // Add force delete route

module.exports = router;