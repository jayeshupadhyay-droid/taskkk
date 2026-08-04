require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");

const run = async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Project.deleteMany(), Task.deleteMany()]);

  const alice = await User.create({ name: "Alice Nguyen", email: "alice@taskflow.dev", password: "password123", avatarColor: "#2D5F4C" });
  const ben = await User.create({ name: "Ben Torres", email: "ben@taskflow.dev", password: "password123", avatarColor: "#B8863F" });
  const chloe = await User.create({ name: "Chloe Adeyemi", email: "chloe@taskflow.dev", password: "password123", avatarColor: "#5C6FA0" });

  const project = await Project.create({
    name: "Website Relaunch",
    description: "Rebuild the marketing site on the new design system",
    color: "#2D5F4C",
    owner: alice._id,
    members: [ben._id, chloe._id],
  });

  await Task.insertMany([
    { title: "Audit current site content", project: project._id, status: "done", priority: "medium", assignee: chloe._id, createdBy: alice._id },
    { title: "Design new homepage layout", project: project._id, status: "progress", priority: "high", assignee: ben._id, createdBy: alice._id },
    { title: "Set up CMS collections", project: project._id, status: "backlog", priority: "medium", assignee: alice._id, createdBy: alice._id },
    { title: "QA pass on staging", project: project._id, status: "review", priority: "urgent", assignee: chloe._id, createdBy: alice._id },
  ]);

  console.log("Seed data created. Login with alice@taskflow.dev / password123");
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
