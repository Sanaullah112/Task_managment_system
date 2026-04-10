import Task from "../models/task_model.js";
import mongoose from "mongoose";
 
// create a Task only admin
export const createTask = async(req, res, next) => {
    try {
        const {title, decription, priority, status, dueDaate, assignedTo, todoChecklist, createdBy} = req.body;

        if(!Array.isArray(assignedTo)) {
            res.status(400).json({success: false, message: "assignedTo must be array an user IDs!"});
        }
        const task = await Task.create({title, decription, priority, status, dueDaate, assignedTo, createdBy: req.user.id, todoChecklist});
        res.status(201).json({success: true, message: "Task created successFully", task});
    } catch (error) {
        next(error)
    }
}

export const getTasks = async (req, res, next) => {
  try {
    const { status } = req.query;
    const isAdmin = req.user.role === "admin";

    let filter = {};
    if (status) {
      filter.status = status;
    }

    const userId = new mongoose.Types.ObjectId(req.user.userID);

    let tasks;

    if (isAdmin) {
      tasks = await Task.find(filter)
        .populate("assignedTo", "name email profileImageUrl");
    } else {
      tasks = await Task.find({
        ...filter,
        assignedTo: { $in: [userId] }
      }).populate("assignedTo", "name email profileImageUrl");
    }

    const baseQuery = isAdmin
      ? {}
      : { assignedTo: { $in: [userId] } };

    const allTasks = await Task.countDocuments(baseQuery);
    const pendingTasks = await Task.countDocuments({
      ...baseQuery,
      status: "Pending"
    });
    const inProgressTasks = await Task.countDocuments({
      ...baseQuery,
      status: "In Progress"
    });
    const completedTasks = await Task.countDocuments({
      ...baseQuery,
      status: "Completed"
    });

    res.status(200).json({
      tasks,
      statusSummary: {
        all: allTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id)
      .populate("assignedTo", "name email profileImageUrl")
      .populate("createdBy", "name email");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

export const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({});
    res.status(200).json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};

export const updateTasks = async (req, res, next) => {
  try {
    const tasks = await Task.findById(req.params.id);

     if(!tasks) {
       res.status(404).json({success: false, message: "Tasks not found!"});
    }
     tasks.title = req.body.title || tasks.title,
     tasks.decription = req.body.decription || tasks.decription,
     tasks.priority = req.body.priority || tasks.priority,
     tasks.dueDaate = req.body.dueDaate || tasks.dueDaate,
     tasks.attachments = req.body.attachments || tasks.attachments,
     tasks.todoChecklist = req.body.todoChecklist || tasks.todoChecklist

     if(req.body.assignedTo) {
      if(!Array.isArray(req.body.assignedTo)) {
         res.status(400).json({success: false, message: "assniigedTo must be an array of user IDs!"});
      }
     }
     const save = await tasks.save()
     res.status(201).json({success:true, message: "Task update successFully", save});
  } catch (error) {
    next(error);
  }
}

export const deleteTasks = async (req, res, next) => {
  try {
    const tasks = await Task.findById(req.params.id);

    if(!tasks) {
       res.status(404).json({success: false, message: "Tasks not found!"});
    }
    await tasks.deleteOne();
    res.status(200).json({success: true, message: "Tasks Deleted SuccessFully."});
  } catch (error) {
   next(error); 
  }
}

export const updateTaskStatus = async (req, res, next) => {
  try {
    const tasks = await Task.findById(req.params.id);

    if(!tasks) {
       res.status(404).json({success: false, message: "Tasks not found!"});
    }
    tasks.status = req.body.status || tasks.status
    if(tasks.status === "Completed"){
      tasks.todoChecklist.forEach((items) => (items.Completed = true));
    }
    await tasks.save()
    res.status(200).json({success:true, message: "Tasks status updated successfylly",tasks});
  } catch (error) {
    next(error);
  }
}

export const updateTaskChecklist = async (req, res, next) => {
  try {
    const { todoChecklist } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found!",
      });
    }

    // Authorization: only assigned users or admin
    const isAuthorized =
      req.user.role === "admin" ||
      task.assignedTo.some((userId) => userId.toString() === req.user.userID);

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update checklist!",
      });
    }

    // Update checklist
    task.todoChecklist = todoChecklist;

    // Calculate progress
    const completedCount = task.todoChecklist.filter((item) => item.completed)
      .length;
    const totalItems = task.todoChecklist.length;

    task.progress = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

    // Update task status
    if (task.progress === 100) {
      task.status = "Completed";
    } else if (task.progress > 0) {
      task.status = "In Progress";
    } else {
      task.status = "Pending";
    }

    await task.save();

    // Return updated task with populated assignedTo
    const updatedTask = await Task.findById(req.params.id).populate(
      "assignedTo",
      "name email profileImageUrl"
    );

    res.status(200).json({
      success: true,
      message: "Task checklist updated",
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardData = async (req, res, next) => {
  try {
    // fetch statistics
    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: "Pending" });
    const completedTasks = await Task.countDocuments({ status: "Completed" })
    const overdueTasks = await Task.countDocuments({ status: {$ne: "Completed"}, dueDaate: {$lt: new Date()} })
    
    const taskStatuses = ["Pending", "In Progress", "Completed"]
    const taskDistributionRaw = await Task.aggregate([
      {
        $group: {_id: "$status", count: {$sum:1}},
      },
    ]);;
    const taskDistribution = taskStatuses.reduce((acc, status)=>{
      const formattedKey = status.replace(/\s+/g, "")
      acc[formattedKey] = taskDistributionRaw.find((item)=> item._id === status)?.count || 0
      return acc
    },{})
    taskDistribution["All"] = totalTasks
    
    // Task distribution by priority
    const taskPriorities = ["Low", "Medium", "High"]
    const taskPriorityLevelRaw =  await Task.aggregate([
      {
        $group: {_id: "$priority", count: {$sum:1}},
      },
    ]);;
    const taskPriorityLevel = taskPriorities.reduce((acc, priority)=>{
      acc[priority] = taskPriorityLevelRaw.find((item)=> item._id === priority)?.count || 0
      return acc
    },{})

    // Fetch recent 10 tasks
    const recentTasks = await Task.find().sort({ createdAt: -1}).limit(10).select("title status priority dueDaate createAt")
    res.status(200).json({statistics: {
      totalTasks,
      pendingTasks,
      completedTasks,
      overdueTasks
    },
    charts: {
      taskDistribution,
      taskPriorityLevel
    },
    recentTasks,
  })
  } catch (error) {
    next(error);
  }
}

export const userDashboardData = async (req, res, next) => {
  try {
    const userId = req.user.userID

    // fetch statistics for user-specific tasks 
    const totalTasks = await Task.countDocuments({ assignedTo: userId})
    const pendingTasks = await Task.countDocuments({ assignedTo: userId, status: "Pending"})
    const completedTasks = await Task.countDocuments({ assignedTo: userId, status: "Completed"})
    const overdueTasks = await Task.countDocuments({ assignedTo: userId, status: {$ne: "Completed"}, dueDaate:{$lt: new Date()}})
     
    // Task distribution by status
    const taskStatuses = ["Pending", "In Progress", "Completed"]
    const userObjectId = new mongoose.Types.ObjectId(userId);
  
    const taskDistributionRaw = await Task.aggregate([
      {
        $match: { assignedTo: userObjectId}
      },
      {
        $group: {_id: "$status", count: {$sum:1}},
      },
    ]);
    const taskDistribution = taskStatuses.reduce((acc, status)=>{
      const formattedKey = status.replace(/\s+/g, "")
      acc[formattedKey] = taskDistributionRaw.find((item)=> item._id === status)?.count || 0
      return acc
    },{})
    taskDistribution["All"] = totalTasks

    // Task distribution by priority
    const taskPriorities = ["Low", "Medium", "High"]
    const taskPriorityLevelRaw =  await Task.aggregate([
        {
        $match: { assignedTo: userObjectId}
      },
      {
        $group: {_id: "$priority", count: {$sum:1}},
      },
    ]);;
    const taskPriorityLevel = taskPriorities.reduce((acc, priority)=>{
      acc[priority] = taskPriorityLevelRaw.find((item)=> item._id === priority)?.count || 0
      return acc
    },{})

    // Fetch recent 10 tasks
    const recentTasks = await Task.find({ assignedTo: userObjectId }).sort({ createdAt: -1}).limit(10).select("title status priority dueDaate createAt")
    res.status(200).json({
      message:"Welcome user",
    statistics: {
      totalTasks,
      pendingTasks,
      completedTasks,
      overdueTasks
    },
    charts: {
      taskDistribution,
      taskPriorityLevel
    },
    recentTasks,
  })
  } catch (error) {
    next(error);
  }
}
