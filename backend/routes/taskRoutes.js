
const express = require("express");
const mongoose = require("mongoose");

const Task = require("../models/Task");
const authMiddleware = require("../middleware/authMiddleware");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

// Protect all task APIs
router.use(authMiddleware);

// Validate task title
function validateTitle(title) {
  if (typeof title !== "string" || !title.trim()) {
    throw new AppError("Enter a task name", 400);
  }

  const cleanTitle = title.trim();

  if (cleanTitle.length < 3) {
    throw new AppError(
      "Task title must be at least 3 characters",
      400
    );
  }

  if (cleanTitle.length > 100) {
    throw new AppError(
      "Task title cannot exceed 100 characters",
      400
    );
  }

  return cleanTitle;
}

// Validate task ID
function validateTaskId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError("Invalid task ID", 400));
  }

  next();
}

// Get logged-in user's tasks
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const tasks = await Task.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(tasks);
  })
);

// Add a task
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const title = validateTitle(req.body?.title);

    const task = await Task.create({
      title,
      userId: req.user.id,
    });

    res.status(201).json(task);
  })
);

// Edit a task
router.put(
  "/:id",
  validateTaskId,
  asyncHandler(async (req, res) => {
    const title = validateTitle(req.body?.title);

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      { title },
      { new: true, runValidators: true }
    );

    if (!task) {
      throw new AppError("Task not found", 404);
    }

    res.json(task);
  })
);

// Complete / Undo a task
router.patch(
  "/:id",
  validateTaskId,
  asyncHandler(async (req, res) => {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!task) {
      throw new AppError("Task not found", 404);
    }

    task.completed = !task.completed;

    await task.save();

    res.json(task);
  })
);

// Delete a task
router.delete(
  "/:id",
  validateTaskId,
  asyncHandler(async (req, res) => {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!task) {
      throw new AppError("Task not found", 404);
    }

    res.json({
      message: "Task deleted successfully",
    });
  })
);

module.exports = router;
