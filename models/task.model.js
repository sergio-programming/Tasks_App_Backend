import mongoose from "mongoose";

export const TaskStatus = ['pending', 'in-progress', 'completed'];
export const TaskPriority = ['low', 'medium', 'high'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 6
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 12
    },
    status: {
      type: String,
      enum: TaskStatus,
      default: 'pending'
    },
    priority: {
      type: String,
      enum: TaskPriority,
      default: 'medium'
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    completedAt: {
      type: Date
    },
    daysToComplete: {
      type: Number
    }
  },
  { timestamps: true }
);

export const Task = mongoose.model("Task", taskSchema);
