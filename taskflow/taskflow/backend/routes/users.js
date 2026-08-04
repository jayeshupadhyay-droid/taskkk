const express = require("express");
const router = express.Router();
const { listUsers, updateProfile, changePassword } = require("../controllers/userController");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/", listUsers);
router.put("/profile", updateProfile);
router.put("/password", changePassword);

module.exports = router;
