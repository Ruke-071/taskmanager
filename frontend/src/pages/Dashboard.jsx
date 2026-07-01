import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { LogOut, Plus, Trash2 } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // New task form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data.data.tasks);
    } catch (err) {
      console.error('Failed to fetch tasks', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    setError('');

    try {
      const res = await api.post('/tasks', { title, description });
      setTasks([res.data.data.task, ...tasks]); // Add new task to top of list
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleTaskStatus = async (task) => {
    // Optimistic UI update
    const updatedTasks = tasks.map(t => 
      t.id === task.id ? { ...t, completed: !t.completed } : t
    );
    setTasks(updatedTasks);

    try {
      await api.put(`/tasks/${task.id}`, { completed: !task.completed });
    } catch (err) {
      // Revert on failure
      fetchTasks();
      console.error('Failed to update task', err);
    }
  };

  const deleteTask = async (taskId) => {
    // Optimistic UI update
    setTasks(tasks.filter(t => t.id !== taskId));

    try {
      await api.delete(`/tasks/${taskId}`);
    } catch (err) {
      // Revert on failure
      fetchTasks();
      console.error('Failed to delete task', err);
    }
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <span style={{ fontSize: '1.5rem' }}>✓</span> Task Manager
        </div>
        <div className="nav-actions">
          <span className="user-greeting">Hello, <strong style={{color: 'var(--text-color)'}}>{user?.name}</strong></span>
          <button onClick={logout} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-content animate-fade-in">
        
        {/* Create Task Card */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>Add New Task</h2>
          
          {error && <div className="message error">{error}</div>}
          
          <form onSubmit={handleCreateTask}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={isSubmitting || !title.trim()}
              >
                {isSubmitting ? <span className="loader"></span> : <><Plus size={18} /> Add Task</>}
              </button>
            </div>
          </form>
        </div>

        {/* Task List */}
        <div>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Your Tasks 
            <span style={{ fontSize: '0.875rem', background: 'var(--border-color)', padding: '0.2rem 0.6rem', borderRadius: '1rem', color: 'var(--text-muted)' }}>
              {tasks.length}
            </span>
          </h2>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div className="loader" style={{ borderColor: 'rgba(59, 130, 246, 0.3)', borderTopColor: 'var(--primary)', margin: '0 auto' }}></div>
            </div>
          ) : tasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', background: 'var(--card-bg)', borderRadius: 'var(--radius)', border: '1px dashed var(--border-color)' }}>
              <p style={{ color: 'var(--text-muted)' }}>No tasks found. Create one above!</p>
            </div>
          ) : (
            <div>
              {tasks.map((task) => (
                <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                  <div className="checkbox-wrapper">
                    <input
                      type="checkbox"
                      className="custom-checkbox"
                      checked={task.completed}
                      onChange={() => toggleTaskStatus(task)}
                    />
                  </div>
                  
                  <div className="task-content">
                    <h3 className="task-title">{task.title}</h3>
                    {task.description && <p className="task-desc">{task.description}</p>}
                    
                    {/* Admin view: show owner name if available (since admins see all tasks) */}
                    {task.user && user?.role === 'ADMIN' && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '0.5rem', display: 'inline-block' }}>
                        Owner: {task.user.name}
                      </span>
                    )}
                  </div>

                  <div className="task-actions">
                    <button 
                      onClick={() => deleteTask(task.id)}
                      className="btn-icon" 
                      title="Delete Task"
                    >
                      <Trash2 size={18} color="var(--danger)" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
