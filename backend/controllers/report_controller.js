import Task from '../models/task_model.js'
import excelJs from 'exceljs';
import User from '../models/user_model.js';


export const exportTaskReport = async (req, res, next) => {
    try {
        const tasks = await Task.find().populate("assignedTo","name email");

        const workbook = new excelJs.Workbook()
        const worksheet = workbook.addWorksheet("Tasks Report")

        worksheet.columns = [
            { header: "Task Id", key: "_id", width: 25 },
            { header: "Title", key: "title", width: 30 },
            { header: "Description", key: "description", width: 50 },
            { header: "Priority", key: "priority", width: 15 },
            { header: "Status", key: "status", width: 20 },
            { header: "Due Date", key: "duedate", width: 20 },
            { header: "Assigned To", key: "assignedTo", width: 30 },
        ];

        tasks.forEach((task)=> {
            const assignedTo = task.assignedTo.map((user) => `${user.name} (${user.email})`).join(", ")

            worksheet.addRow({
                _id: task.id,
                title: task.title,
                description: task.description,
                priority: task.priority,
                status: task.status,
                dueDate: task.dueDate.toISOString().split("T")[0],
                assignedTo: assignedTo || "Unassigned"
            })
        });
        res.setHeader("Content-Type","attachment/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Desposition", 'attachment; filename="tasks_report.xlsx"');

        return workbook.xlsx.write(res).then(()=> {
            res.end()
        });
        
    } catch (error) {
        next(error);
    }
}

export const exportUsersReport = async (req, res, next) => {
    try {
      const users = await User.find().select("name email _id").lean()

      const userTasks = await Task.find().populate("assignedTo", "name email _id")

      const userTasksMap = {}

      users.forEach((user)=> {
        userTasksMap[user._id] = {
            name: user.name,
            email: user.email,
            taskCount: 0,
            pendingTask: 0,
            inProgressTask: 0,
            completedTask: 0,
        }
      })

      userTasks.forEach((task)=> {
        if(task.assignedTo) {
            task.assignedTo.forEach((assignedUser)=> {
                if(userTasksMap[assignedUser._id]) {
                    userTasksMap[assignedUser._id].taskCount += 1

                    if(task.status === "Pending") {
                        userTasksMap[assignedUser._id].pendingTask += 1
                    }else if(task.status  === "In Progress") {
                       userTasksMap[assignedUser._id].inProgressTask += 1
                    }else if(task.status  === "Completed") {
                       userTasksMap[assignedUser._id].completedTask += 1
   
                    }
                }
            })
        }
      })

       const workbook = new excelJs.Workbook()
        const worksheet = workbook.addWorksheet("User Task Report")

          worksheet.columns = [
            { header: "User Name", key: "name", width: 30 },
            { header: "Email", key: "email", width: 40 },
            { header: "Total Assigned Tasks", key: "taskcount", width: 20 },
            { header: "Pending Tasks", key: "pendingTasks", width: 20 },
            { header: "In Progress Tasks", key: "inProgressTasks", width: 20 },
            { header: "Completed Tasks", key: "completedTasks", width: 20 }
        ];

        Object.values(userTasksMap).forEach((user)=> {
           worksheet.addRow(user)
        });
        res.setHeader("Content-Type","attachment/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Desposition", 'attachment; filename="users_report.xlsx"');

        return workbook.xlsx.write(res).then(()=> {
            res.end()
        });

    } catch (error) {
        next(error)
    }
}