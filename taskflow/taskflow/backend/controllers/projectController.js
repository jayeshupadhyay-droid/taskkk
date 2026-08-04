const Project = require("../models/Project");
const Task = require("../models/Task");
const Notification = require("../models/Notification");

const isMember = (project, userId) =>
  project.owner.toString() === userId.toString() ||
  project.members.some((m) => m.toString() === userId.toString());

exports.createProject = async (req, res, next) => {
  try {
    const { name, description, color, members } = req.body;
    if (!name) return res.status(400).json({ message: "Project name is required" });

    const project = await Project.create({
      name,
      description,
      color: color || "#2D5F4C",
      owner: req.user._id,
      members: members || [],
    });

    for (const memberId of members || []) {
      await Notification.create({
        recipient: memberId,
        type: "project_invite",
        message: `${req.user.name} added you to "${project.name}"`,
        project: project._id,
      });
    }

    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
};

exports.getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
      archived: false,
    })
      .populate("owner", "name email avatarColor")
      .populate("members", "name email avatarColor")
      .sort({ createdAt: -1 });
    res.json({ projects });
  } catch (err) {
    next(err);
  }
};

exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email avatarColor")
      .populate("members", "name email avatarColor");
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (!isMember(project, req.user._id)) return res.status(403).json({ message: "Not a member of this project" });
    res.json({ project });
  } catch (err) {
    next(err);
  }
};

exports.updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can edit this project" });
    }
    const { name, description, color, members, archived } = req.body;
    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (color) project.color = color;
    if (members) project.members = members;
    if (archived !== undefined) project.archived = archived;
    await project.save();
    res.json({ project });
  } catch (err) {
    next(err);
  }
};

exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can delete this project" });
    }
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();
    res.json({ message: "Project deleted" });
  } catch (err) {
    next(err);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    });
    const projectIds = projects.map((p) => p._id);

    const tasks = await Task.find({ project: { $in: projectIds } });
    const myTasks = tasks.filter((t) => t.assignee && t.assignee.toString() === req.user._id.toString());

    const byStatus = { backlog: 0, progress: 0, review: 0, done: 0 };
    tasks.forEach((t) => { byStatus[t.status] = (byStatus[t.status] || 0) + 1; });

    const byPriority = { low: 0, medium: 0, high: 0, urgent: 0 };
    tasks.forEach((t) => { byPriority[t.priority] = (byPriority[t.priority] || 0) + 1; });

    const overdue = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done"
    ).length;

    res.json({
      totalProjects: projects.length,
      totalTasks: tasks.length,
      myTasks: myTasks.length,
      completedTasks: byStatus.done,
      overdue,
      byStatus,
      byPriority,
    });
  } catch (err) {
    next(err);
  }
};
