import { useState, useEffect } from 'react';
import {
  CheckSquare, Plus, Trash2, ArrowRight, ArrowLeft,
  Calendar, AlertCircle, X, Check
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import './Tasks.css';

const INITIAL_TASKS = [
  {
    id: 1,
    title: 'Export 4K final master cut for Velvet Streetwear Ad',
    category: 'Video Editing',
    priority: 'High',
    column: 'In Progress',
    dueDate: '2026-10-21'
  },
  {
    id: 2,
    title: 'Design 5 social media banner variations in 1080x1350',
    category: 'Graphic Design',
    priority: 'Medium',
    column: 'To Do',
    dueDate: '2026-10-23'
  },
  {
    id: 3,
    title: 'Integrate PayHere / Stripe checkout API into React Store',
    category: 'Web Development',
    priority: 'High',
    column: 'In Progress',
    dueDate: '2026-10-25'
  },
  {
    id: 4,
    title: 'Client feedback review: revise color palette on logo vector',
    category: 'Graphic Design',
    priority: 'Low',
    column: 'In Review',
    dueDate: '2026-10-22'
  },
  {
    id: 5,
    title: 'Wireframe mobile checkout flow in Figma',
    category: 'UI/UX Design',
    priority: 'Medium',
    column: 'Done',
    dueDate: '2026-10-18'
  }
];

const COLUMNS = ['To Do', 'In Progress', 'In Review', 'Done'];

export default function Tasks() {
  const { confirm, toast } = useModal();
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('muxx_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    category: 'Graphic Design',
    priority: 'Medium',
    column: 'To Do',
    dueDate: ''
  });

  useEffect(() => {
    localStorage.setItem('muxx_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    setTasks([...tasks, { ...newTask, id: Date.now() }]);
    setIsModalOpen(false);
    toast('Task added to production board!', 'success');
    setNewTask({
      title: '',
      category: 'Graphic Design',
      priority: 'Medium',
      column: 'To Do',
      dueDate: ''
    });
  };

  const handleMoveTask = (id, direction) => {
    setTasks(
      tasks.map((t) => {
        if (t.id !== id) return t;
        const currentIdx = COLUMNS.indexOf(t.column);
        const nextIdx = currentIdx + direction;
        if (nextIdx >= 0 && nextIdx < COLUMNS.length) {
          return { ...t, column: COLUMNS[nextIdx] };
        }
        return t;
      })
    );
  };

  const handleDeleteTask = async (id, taskTitle = 'this task') => {
    const ok = await confirm({
      title: 'Delete Task?',
      message: `Are you sure you want to remove "${taskTitle}" from the board?`,
      confirmText: 'Delete Task',
      cancelText: 'Keep Task',
      variant: 'danger',
    });

    if (ok) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast('Task deleted', 'success');
    }
  };

  return (
    <div className="admin-tasks-page">
      {/* Header */}
      <div className="tasks-header">
        <div>
          <h1 className="tasks-page-title">Tasks & Production Board</h1>
          <p className="tasks-page-subtitle">
            Manage your daily workflow, priorities, and project milestones.
          </p>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => setIsModalOpen(true)}
          id="open-add-task-modal"
        >
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>

      {/* Kanban Board Columns */}
      <div className="kanban-board">
        {COLUMNS.map((columnName) => {
          const colTasks = tasks.filter((t) => t.column === columnName);
          return (
            <div key={columnName} className="kanban-column glass-card">
              <div className="kanban-col-header">
                <div className="col-title-wrap">
                  <span className="col-name">{columnName}</span>
                  <span className="col-count">{colTasks.length}</span>
                </div>
              </div>

              <div className="kanban-cards-list">
                {colTasks.map((t) => (
                  <div key={t.id} className="kanban-task-card glass-card">
                    <div className="task-card-top">
                      <span className="category-pill">{t.category}</span>
                      <span
                        className={`badge ${
                          t.priority === 'High'
                            ? 'badge-pink'
                            : t.priority === 'Medium'
                            ? 'badge-orange'
                            : 'badge-cyan'
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>

                    <p className="task-title">{t.title}</p>

                    <div className="task-meta">
                      {t.dueDate && (
                        <div className="task-due">
                          <Calendar size={12} />
                          <span>{t.dueDate}</span>
                        </div>
                      )}
                    </div>

                    {/* Move controls */}
                    <div className="task-actions-row">
                      <button
                        className="task-nav-btn"
                        disabled={COLUMNS.indexOf(t.column) === 0}
                        onClick={() => handleMoveTask(t.id, -1)}
                        title="Move back"
                      >
                        <ArrowLeft size={13} />
                      </button>

                      <button
                        className="delete-task-btn"
                        onClick={() => handleDeleteTask(t.id, t.title)}
                        title="Delete task"
                      >
                        <Trash2 size={13} />
                      </button>

                      <button
                        className="task-nav-btn"
                        disabled={
                          COLUMNS.indexOf(t.column) === COLUMNS.length - 1
                        }
                        onClick={() => handleMoveTask(t.id, 1)}
                        title="Move forward"
                      >
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                ))}

                {colTasks.length === 0 && (
                  <div className="empty-column-hint">
                    <span>No tasks in {columnName}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Task Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card animate-scale-in">
            <div className="modal-header">
              <h2>Create New Task</h2>
              <button
                className="modal-close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddTask} className="modal-form">
              <div className="input-group">
                <label className="input-label">Task Description</label>
                <textarea
                  className="input-field textarea-field"
                  placeholder="What needs to get done? (e.g. Color grade commercial video sequence 3)"
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Service Category</label>
                  <select
                    className="input-field"
                    value={newTask.category}
                    onChange={(e) =>
                      setNewTask({ ...newTask, category: e.target.value })
                    }
                  >
                    <option value="Graphic Design">Graphic Design</option>
                    <option value="Video Editing">Video Editing</option>
                    <option value="Web Development">Web Development</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Photography">Photography</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Priority</label>
                  <select
                    className="input-field"
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask({ ...newTask, priority: e.target.value })
                    }
                  >
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Board Column</label>
                  <select
                    className="input-field"
                    value={newTask.column}
                    onChange={(e) =>
                      setNewTask({ ...newTask, column: e.target.value })
                    }
                  >
                    {COLUMNS.map((col) => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Due Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={newTask.dueDate}
                    onChange={(e) =>
                      setNewTask({ ...newTask, dueDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
