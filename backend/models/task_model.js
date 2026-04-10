import mongoose from "mongoose";

/* Sub-schema for checklist items */
const todoSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
    {
    title: {
        type: String,
        required: true
        },
    decription: {
        type: String,
        },
    priority: {
        type: String,
        enum: ["Low","Medium","High"],
        default: "Low",
    },
    status: {
        type: String,
        enum: ["Pending", "In Progress", "Completed"],
        default: "Pending",
    },
    dueDaate: {
        type: Date,
        required: true,
    },
    assignedTo: [
       {
         type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],
     createdBy: [
       { type: mongoose.Schema.Types.ObjectId,
        ref: "User"}
     ],
    attachments: [{type: String}],
    todoChecklist: [todoSchema],
    progress: { type: Number, default: 0},
    },{timestamps: true}
);

const Task = new mongoose.model("Task",taskSchema);

export default Task;