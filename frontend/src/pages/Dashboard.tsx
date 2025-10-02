import React, { useState, useContext, type JSX } from 'react';
import { toast } from 'react-toastify';
import AuthContext from '../context/AuthContext';
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from '../hooks/useTasks';
import { useValidation } from '../hooks/useValidation';
import '../css/DashBoard.css';

interface Task {
  _id: string;
  title: string;
  description?: string;
  completed: boolean;
}

const Dashboard = (): JSX.Element => {
  const { user } = useContext(AuthContext);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');

  // React Query hooks
  const { data: tasks = [], isLoading: loading, error } = useTasks();
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();

  // Real-time validation
  const validation = useValidation({
    title: {
      required: true,
      minLength: 1,
      maxLength: 100,
    },
    description: {
      maxLength: 500,
    },
  });

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const formData = {
      title: newTaskTitle,
      description: newTaskDescription,
    };

    if (!validation.validateForm(formData)) {
      toast.error('Please fix validation errors.');
      return;
    }
    
    createTaskMutation.mutate(formData, {
      onSuccess: () => {
        setNewTaskTitle('');
        setNewTaskDescription('');
        validation.reset();
        toast.success('Task created successfully!');
      },
      onError: () => {
        toast.error('Failed to create task.');
      },
    });
  };

  const handleUpdateTask = async (id: string, completed: boolean) => {
    updateTaskMutation.mutate(
      { id, completed },
      {
        onSuccess: () => {
          toast.success('Task updated successfully!');
        },
        onError: () => {
          toast.error('Failed to update task.');
        },
      }
    );
  };

  const handleDeleteTask = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }
    
    deleteTaskMutation.mutate(id, {
      onSuccess: () => {
        toast.success('Task deleted successfully!');
      },
      onError: () => {
        toast.error('Failed to delete task.');
      },
    });
  };

  const handleInputChange = (field: string, value: string) => {
    if (field === 'title') {
      setNewTaskTitle(value);
    } else if (field === 'description') {
      setNewTaskDescription(value);
    }
    
    validation.handleChange(field, value, {
      title: newTaskTitle,
      description: newTaskDescription,
    });
  };

  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;

  return (
    <div className="dashboard-container">
      <div className="dashboard-sidebar">
        <h3>Overview</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-number">{totalTasks}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{completedTasks}</span>
            <span className="stat-label">Completed</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{totalTasks - completedTasks}</span>
            <span className="stat-label">Remaining</span>
          </div>
        </div>
      </div>

      <div className="dashboard-main">
        <div className="dashboard-header">
          <h2>Welcome back, {user?.username || 'Guest'}!</h2>
          <p>Manage your tasks efficiently and stay productive</p>
        </div>

        <div className="task-form">
          <h4>Create New Task</h4>
          <form onSubmit={handleCreateTask}>
            <div className="task-form-grid">
              <div className="form-field">
                <label>Task Title</label>
                <input
                  type="text"
                  placeholder="Enter task title"
                  value={newTaskTitle}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  onBlur={() => validation.handleBlur('title')}
                  className={validation.errors.title && validation.touched.title ? 'error' : ''}
                  required
                />
                {validation.errors.title && validation.touched.title && (
                  <span className="error-message">{validation.errors.title}</span>
                )}
              </div>
              <div className="form-field">
                <label>Description (Optional)</label>
                <input
                  type="text"
                  placeholder="Add a description"
                  value={newTaskDescription}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  onBlur={() => validation.handleBlur('description')}
                  className={validation.errors.description && validation.touched.description ? 'error' : ''}
                />
                {validation.errors.description && validation.touched.description && (
                  <span className="error-message">{validation.errors.description}</span>
                )}
              </div>
              <button type="submit">
                Add Task
              </button>
            </div>
          </form>
        </div>

        <div className="tasks-section">
          <h3>Your Tasks</h3>
          
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading tasks...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <h4>No tasks yet!</h4>
              <p>Create your first task above to get started with organizing your work.</p>
            </div>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <li key={task._id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                  <div className="task-content">
                    <div className="task-title">{task.title}</div>
                    {task.description && (
                      <div className="task-description">{task.description}</div>
                    )}
                  </div>
                  <div className="task-actions">
                    <button 
                      className={task.completed ? 'incomplete-btn' : 'complete-btn'}
                      onClick={() => handleUpdateTask(task._id, !task.completed)}
                    >
                      {task.completed ? 'Mark Incomplete' : 'Mark Complete'}
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteTask(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
