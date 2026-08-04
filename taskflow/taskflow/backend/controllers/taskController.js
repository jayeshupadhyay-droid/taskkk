const Task = require("../models/Task");
const Project = require("../models/Project");
const Notification = require("../models/Notification");

const assertMember = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) {
    const err = new Error("Project not found");
    err.statusCode = 404;
    throw err;
  }
  const member =
    project.owner.toString() === userId.toString() ||
    project.members.some((m) => m.toString() === userId.toString());
  if (!member) {
    const err = new Error("Not a member of this project");
    err.statusCode = 403;
    throw err;
  }
  return project;
};

exports.createTask = async (req, res, next) => {
  try {
    const { title, description, project, status, priority, assignee, dueDate } = req.body;
    if (!title || !project) return res.status(400).json({ message: "Title and project are required" });

    await assertMember(project, req.user._id);

    const task = await Task.create({
      title,
      description,
      project,
      status: status || "backlog",
      priority: priority || "medium",
      assignee: assignee || null,
      dueDate: dueDate || null,
      createdBy: req.user._id,
    });

    if (assignee && assignee !== req.user._id.toString()) {
      await Notification.create({
        recipient: assignee,
        type: "task_assigned",
        message: `${req.user.name} assigned you to "${task.title}"`,
        task: task._id,
        project,
      });
    }

    const populated = await task.populate("assignee", "name email avatarColor");
    res.status(201).json({ task: populated });
  } catch (err) {
    next(err);
  }
};

exports.getTasks = async (req, res, next) => {
  try {
    const { project, status, priority, assignee, search } = req.query;
    const filter = {};
    if (project) {
      await assertMember(project, req.user._id);
      filter.project = project;
    } else {
      const projects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select("_id");
      filter.project = { $in: projects.map((p) => p._id) };
    }
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignee = assignee;
    if (search) filter.title = { $regex: search, $options: "i" };

    const tasks = await Task.find(filter)
      .populate("assignee", "name email avatarColor")
      .populate("createdBy", "name email avatarColor")
      .sort({ order: 1, createdAt: -1 });
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
};

exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignee", "name email avatarColor")
      .populate("createdBy", "name email avatarColor")
      .populate("comments.author", "name avatarColor");
    if (!task) return res.status(404).json({ message: "Task not found" });
    await assertMember(task.project, req.user._id);
    res.json({ task });
  } catch (err) {
    next(err);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    await assertMember(task.project, req.user._id);

    const { title, description, status, priority, assignee, dueDate, order } = req.body;
    const prevAssignee = task.assignee?.toString();

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (assignee !== undefined) task.assignee = assignee || null;
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (order !== undefined) task.order = order;

    await task.save();

    if (assignee && assignee !== prevAssignee && assignee !== req.user._id.toString()) {
      await Notification.create({
        recipient: assignee,
        type: "task_assigned",
        message: `${req.user.name} assigned you to "${task.title}"`,
        task: task._id,
        project: task.project,
      });
    }

    const populated = await task.populate("assignee", "name email avatarColor");
    res.json({ task: populated });
  } catch (err) {
    next(err);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    await assertMember(task.project, req.user._id);
    await task.deleteOne();
    res.json({ message: "Task deleted" });
  } catch (err) {
    next(err);
  }
};

exports.addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Comment text is required" });
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    await assertMember(task.project, req.user._id);

    task.comments.push({ author: req.user._id, text });
    await task.save();

    if (task.assignee && task.assignee.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: task.assignee,
        type: "comment_added",
        message: `${req.user.name} commented on "${task.title}"`,
        task: task._id,
        project: task.project,
      });
    }

    const populated = await task.populate("comments.author", "name avatarColor");
    res.status(201).json({ comments: populated.comments });
  } catch (err) {
    next(err);
  }
};

exports.addAttachment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    await assertMember(task.project, req.user._id);
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const attachment = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      size: req.file.size,
      uploadedBy: req.user._id,
    };
    task.attachments.push(attachment);
    await task.save();
    res.status(201).json({ attachments: task.attachments });
  } catch (err) {
    next(err);
  }
};
