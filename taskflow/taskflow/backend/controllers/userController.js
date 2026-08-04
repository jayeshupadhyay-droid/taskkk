const User = require("../models/User");

exports.listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("name email avatarColor role");
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, bio, avatarColor } = req.body;
    const user = req.user;
    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (avatarColor) user.avatarColor = avatarColor;
    await user.save();
    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new password are required" });
    }
    const user = await User.findById(req.user._id).select("+password");
    const match = await user.comparePassword(currentPassword);
    if (!match) return res.status(401).json({ message: "Current password is incorrect" });
    user.password = newPassword;
    await user.save();
    res.json({ message: "Password updated" });
  } catch (err) {
    next(err);
  }
};
