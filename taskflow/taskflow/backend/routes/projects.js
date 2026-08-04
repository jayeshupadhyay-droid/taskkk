const express = require("express");
const router = express.Router();
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  getDashboardStats,
} = require("../controllers/projectController");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/stats/dashboard", getDashboardStats);
router.route("/").get(getProjects).post(createProject);
router.route("/:id").get(getProject).put(updateProject).delete(deleteProject);

module.exports = router;
