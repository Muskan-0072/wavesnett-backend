const express = require("express");
const router = express.Router();
const { getServerInfo } = require("../controllers/serverInfo.controller");

router.get("/", getServerInfo);

module.exports = router;
