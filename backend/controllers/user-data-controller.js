import Task from "../models/task_model.js";
import User from "../models/user_model.js"


// User getting and show to admin only
export const getUser = async (req, res, next) => {
   try {
     const users = await User.find({ role : "user"}).select("-password");

    const userWithTaskCount = await  Promise.all(
        users.map(async (user)=>{
            const pendingTask = await Task.countDocuments({
                assignedTo: user._id,
                status: "Pending"
            });
          const inProgressTask = await Task.countDocuments({
                assignedTo: user._id,
                status: "In Progress"
            });
          const completedTask = await Task.countDocuments({
                assignedTo: user._id,
                status: "Completed"
            });
            return {
                ...user._doc,
                pendingTask,
                inProgressTask,
                completedTask
            }
        })
    )
    res.status(200).json(userWithTaskCount)
   } catch (error) {
    next(error)
   }
}

// getting User By Id and show to Users
export const getUserById = async(req, res, next) => {
    try {
        const users = await User.findById(req.params.id).select("-password");
        if(!users) return res.status(404).json({success: false, message: "User Not Found!"})
            return res.status(200).json(users)
    } catch (error) {
        next(error);
    }
}