import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("tasks");

    if (savedTasks) {
      return JSON.parse(savedTasks);
    }

    return [];
  });

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();

    if (task.trim() === "") {
      return;
    }

    if (editingId !== null) {
      const updatedTasks = tasks.map((item) => {
        if (item.id === editingId) {
          return {
            ...item,
            title: task,
            priority: priority,
            dueDate: dueDate,
          };
        }

        return item;
      });

      setTasks(updatedTasks);
      setEditingId(null);
    } else {
      const newTask = {
        id: Date.now(),
        title: task,
        priority: priority,
        dueDate: dueDate,
        completed: false,
      };

      setTasks([...tasks, newTask]);
    }

    setTask("");
    setPriority("Medium");
    setDueDate("");
  };

  const completeTask = (id) => {
    const updatedTasks = tasks.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          completed: !item.completed,
        };
      }

      return item;
    });

    setTasks(updatedTasks);
  };

  const deleteTask = (id) => {
    const updatedTasks = tasks.filter((item) => item.id !== id);

    setTasks(updatedTasks);
  };

  const editTask = (id) => {
    const selectedTask = tasks.find((item) => item.id === id);

    if (!selectedTask) {
      return;
    }

    setTask(selectedTask.title);
    setPriority(selectedTask.priority);
    setDueDate(selectedTask.dueDate);
    setEditingId(id);
  };

  const getDueStatus = (date) => {
    if (!date) {
      return "";
    }

    const today = new Date().toISOString().split("T")[0];

    if (date < today) {
      return "Overdue";
    }

    if (date === today) {
      return "Due Today";
    }

    return "";
  };

  // Smart Next Task
  const getNextTask = () => {
    const pendingTasks = tasks.filter(
      (item) => !item.completed
    );

    if (pendingTasks.length === 0) {
      return null;
    }

    const today = new Date().toISOString().split("T")[0];

    const priorityScore = {
      High: 3,
      Medium: 2,
      Low: 1,
    };

    const sortedTasks = [...pendingTasks].sort((a, b) => {
      const aOverdue =
        a.dueDate && a.dueDate < today;

      const bOverdue =
        b.dueDate && b.dueDate < today;

      if (aOverdue !== bOverdue) {
        return bOverdue - aOverdue;
      }

      const aToday = a.dueDate === today;
      const bToday = b.dueDate === today;

      if (aToday !== bToday) {
        return bToday - aToday;
      }

      return (
        priorityScore[b.priority] -
        priorityScore[a.priority]
      );
    });

    return sortedTasks[0];
  };

  const completedCount = tasks.filter(
    (item) => item.completed
  ).length;

  const pendingCount = tasks.filter(
    (item) => !item.completed
  ).length;

  const highPriorityCount = tasks.filter(
    (item) =>
      !item.completed &&
      item.priority === "High"
  ).length;

  const overdueCount = tasks.filter((item) => {
    const today = new Date()
      .toISOString()
      .split("T")[0];

    return (
      !item.completed &&
      item.dueDate &&
      item.dueDate < today
    );
  }).length;

  const completionPercent =
    tasks.length === 0
      ? 0
      : Math.round(
          (completedCount / tasks.length) * 100
        );

  const nextTask = getNextTask();

  return (
    <div className="app">
      <div className="container">

        <h1>Task Manager</h1>

        <p className="subtitle">
          Organize your work and stay productive
        </p>

        {/* Search */}
        <input
          className="search-input"
          type="text"
          placeholder="🔎 Search tasks..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        {/* Add Task Form */}
        <form
          className="task-form"
          onSubmit={addTask}
        >
          <input
            type="text"
            placeholder="Enter a task..."
            value={task}
            onChange={(e) =>
              setTask(e.target.value)
            }
          />

          <select
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value)
            }
          >
            <option value="High">
              High Priority
            </option>

            <option value="Medium">
              Medium Priority
            </option>

            <option value="Low">
              Low Priority
            </option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) =>
              setDueDate(e.target.value)
            }
          />

          <button type="submit">
            {editingId !== null
              ? "Update Task"
              : "Add Task"}
          </button>
        </form>

        {/* Smart Next Task */}
        {nextTask && (
          <div className="next-task">
            <h2>⭐ Focus on this next</h2>

            <h3>{nextTask.title}</h3>

            <p>
              {nextTask.priority} Priority

              {nextTask.dueDate &&
                ` • Due ${nextTask.dueDate}`}
            </p>
          </div>
        )}

        {/* Productivity */}
        <div className="progress-box">
          <div className="progress-header">
            <h2>Productivity</h2>

            <strong>
              {completionPercent}%
            </strong>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${completionPercent}%`,
              }}
            ></div>
          </div>

          <p>
            {completedCount} of {tasks.length}{" "}
            tasks completed
          </p>

          {overdueCount > 0 && (
            <p className="overdue-text">
              ⚠️ {overdueCount} overdue task
              {overdueCount > 1 ? "s" : ""}
            </p>
          )}
        </div>

        {/* Filters */}
        <div className="filters">

          <button
            className={
              filter === "All" ? "active" : ""
            }
            onClick={() => setFilter("All")}
          >
            All
          </button>

          <button
            className={
              filter === "Pending" ? "active" : ""
            }
            onClick={() => setFilter("Pending")}
          >
            Pending
          </button>

          <button
            className={
              filter === "Completed"
                ? "active"
                : ""
            }
            onClick={() =>
              setFilter("Completed")
            }
          >
            Completed
          </button>

        </div>

        {/* Task Summary */}
        <div className="task-summary">

          <div>
            <strong>{tasks.length}</strong>
            <span>Total</span>
          </div>

          <div>
            <strong>{pendingCount}</strong>
            <span>Pending</span>
          </div>

          <div>
            <strong>{completedCount}</strong>
            <span>Completed</span>
          </div>

          <div>
            <strong>
              {highPriorityCount}
            </strong>
            <span>High Priority</span>
          </div>

        </div>

        {/* Task List */}
        <div className="task-list">

          {tasks.length === 0 ? (
            <p className="empty">
              No tasks added yet.
            </p>
          ) : (
            tasks
              .filter((item) => {
                const matchesSearch =
                  item.title
                    .toLowerCase()
                    .includes(
                      search.toLowerCase()
                    );

                if (!matchesSearch) {
                  return false;
                }

                if (filter === "Pending") {
                  return !item.completed;
                }

                if (filter === "Completed") {
                  return item.completed;
                }

                return true;
              })
              .map((item) => (
                <div
                  className={
                    item.completed
                      ? "task-card completed"
                      : "task-card"
                  }
                  key={item.id}
                >

                  <div className="task-info">

                    <h3>{item.title}</h3>

                    <div className="details">

                      <span
                        className={`priority ${item.priority.toLowerCase()}`}
                      >
                        {item.priority}
                      </span>

                      {item.dueDate && (
                        <span>
                          Due: {item.dueDate}

                          {getDueStatus(
                            item.dueDate
                          ) && (
                            <strong>
                              {" • "}
                              {getDueStatus(
                                item.dueDate
                              )}
                            </strong>
                          )}
                        </span>
                      )}

                    </div>

                  </div>

                  <div className="actions">

                    <button
                      className="edit-btn"
                      onClick={() =>
                        editTask(item.id)
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="complete-btn"
                      onClick={() =>
                        completeTask(item.id)
                      }
                    >
                      {item.completed
                        ? "Undo"
                        : "Complete"}
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() =>
                        deleteTask(item.id)
                      }
                    >
                      Delete
                    </button>

                  </div>

                </div>
              ))
          )}

        </div>

      </div>
    </div>
  );
}

export default App;