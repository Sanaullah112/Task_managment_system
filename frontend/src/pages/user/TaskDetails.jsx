import React, { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import axiosInstance from "../../utils/axioInstance.js"
import DashboardLayout from "../../components/DashboardLayout"
import moment from "moment"
import AvatarGroup from "../../components/AvatarGroup"
import { FaExternalLinkAlt } from "react-icons/fa"

const TaskDetails = () => {
  const { id } = useParams()
  const [task, setTask] = useState(null)

  const getStatusTagColor = (status) => {
    switch (status) {
      case "In Progress":
        return "text-cyan-500 bg-cyan-50 border border-cyan-500/10"
      case "Completed":
        return "text-lime-500 bg-lime-50 border border-lime-500/10"
      default:
        return "text-violet-500 bg-violet-50 border border-violet-500/10"
    }
  }

  const getTaskDetailsById = async () => {
    try {
      const response = await axiosInstance.get(`/tasks/${id}`)

      if (response.data?.task) {
        setTask(response.data.task) // ✅ FIX
      }
    } catch (error) {
      console.log("Error fetching task details:", error)
    }
  }

  const updateTodoChecklist = async (index) => {
    if (!task?.todoChecklist) return

    const todoChecklist = [...task.todoChecklist]
    todoChecklist[index].completed = !todoChecklist[index].completed

    try {
      const response = await axiosInstance.put(`/tasks/${id}/todo`, {
        todoChecklist,
      })

      if (response.data?.task) {
        setTask(response.data.task)
      }
    } catch (error) {
      console.log(error)
    }
  }

  const handleLinkClick = (link) => {
    if (!/^https?:\/\//i.test(link)) {
      link = "https://" + link
    }
    window.open(link, "_blank")
  }

  useEffect(() => {
    if (id) {
      getTaskDetailsById()
    }
  }, [id])

  if (!task) {
    return (
      <DashboardLayout activeMenu={"My Tasks"}>
        <p className="p-6">Loading task details...</p>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout activeMenu={"My Tasks"}>
      <div className="mt-5 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-4">
          <div className="md:col-span-3 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900">
                {task.title}
              </h2>

              <div
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold mt-2 ${getStatusTagColor(
                  task.status
                )}`}
              >
                {task.status}
              </div>

              <div className="mt-4">
                <InfoBox label="Description" value={task.description} />
              </div>

              <div className="grid grid-cols-12 gap-4 mt-4">
                <div className="col-span-4">
                  <InfoBox label="Priority" value={task.priority} />
                </div>

                <div className="col-span-4">
                  <InfoBox
                    label="Due Date"
                    value={
                      task.dueDate
                        ? moment(task.dueDate).format("Do MMM YYYY")
                        : "N/A"
                    }
                  />
                </div>

                <div className="col-span-4">
                  <label className="text-xs font-medium text-slate-500">
                    Assigned To
                  </label>
                  <AvatarGroup
                    avatars={
                      task.assignedTo?.map(
                        (user) => user.profileImageUrl
                      ) || []
                    }
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="text-xs font-medium text-slate-500">
                  Todo Checklist
                </label>

                {task.todoChecklist?.map((item, index) => (
                  <TodoCheckList
                    key={index}
                    text={item.text}
                    isChecked={item.completed}
                    onChange={() => updateTodoChecklist(index)}
                  />
                ))}
              </div>

              {task.attachments?.length > 0 && (
                <div className="mt-4">
                  <label className="text-xs font-medium text-slate-500">
                    Attachments
                  </label>

                  {task.attachments.map((link, index) => (
                    <Attachment
                      key={index}
                      link={link}
                      index={index}
                      onClick={() => handleLinkClick(link)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default TaskDetails

const InfoBox = ({ label, value }) => (
  <>
    <label className="text-xs font-medium text-slate-500">{label}</label>
    <p className="text-sm text-gray-700">{value}</p>
  </>
)

const TodoCheckList = ({ text, isChecked, onChange }) => (
  <div className="flex items-center gap-3 p-3">
    <input type="checkbox" checked={isChecked} onChange={onChange} />
    <p>{text}</p>
  </div>
)

const Attachment = ({ link, index, onClick }) => (
  <div onClick={onClick} className="flex justify-between p-2 cursor-pointer">
    <span>{index + 1}</span>
    <span>{link}</span>
    <FaExternalLinkAlt />
  </div>
)
