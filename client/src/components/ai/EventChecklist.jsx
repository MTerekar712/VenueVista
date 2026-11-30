import React, { useState } from 'react';
import { CheckCircle, Circle, Plus, X, ChevronDown, ChevronUp } from 'lucide-react';

const PRIORITY_COLORS = {
  high: 'text-red-500',
  medium: 'text-yellow-500',
  low: 'text-green-500',
};

const PRIORITY_BG = {
  high: 'bg-red-50 border-red-100',
  medium: 'bg-yellow-50 border-yellow-100',
  low: 'bg-green-50 border-green-100',
};

export default function EventChecklist({ checklist: initialChecklist }) {
  const [tasks, setTasks] = useState(initialChecklist);
  const [newTask, setNewTask] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState({});

  const toggle = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const removeTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks(prev => [...prev, {
      id: `custom-${Date.now()}`,
      category: 'Custom',
      task: newTask.trim(),
      priority: 'medium',
      suggestedTimeBeforeEvent: '',
      completed: false,
    }]);
    setNewTask('');
  };

  const toggleCategory = (cat) => {
    setCollapsedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  const completed = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Group by category
  const grouped = tasks.reduce((acc, t) => {
    if (!acc[t.category]) acc[t.category] = [];
    acc[t.category].push(t);
    return acc;
  }, {});

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-primary p-6 text-white">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="font-display text-xl font-bold mb-1">Event Planning Checklist</h3>
            <p className="text-white/70 text-sm">{completed} of {total} tasks completed</p>
          </div>
          <div className="text-right">
            <span className="font-display text-3xl font-bold">{progress}%</span>
            <p className="text-white/60 text-xs">Complete</p>
          </div>
        </div>
        <div className="h-2 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-gold rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Task groups */}
      <div className="divide-y divide-gray-50">
        {Object.entries(grouped).map(([category, categoryTasks]) => {
          const isCollapsed = collapsedCategories[category];
          const catCompleted = categoryTasks.filter(t => t.completed).length;
          return (
            <div key={category}>
              <button
                onClick={() => toggleCategory(category)}
                className="w-full flex items-center justify-between gap-2 px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-dark text-sm">{category}</span>
                  <span className="text-xs text-muted">({catCompleted}/{categoryTasks.length})</span>
                </div>
                {isCollapsed ? <ChevronDown className="w-4 h-4 text-muted" /> : <ChevronUp className="w-4 h-4 text-muted" />}
              </button>

              {!isCollapsed && (
                <div className="divide-y divide-gray-50">
                  {categoryTasks.map(task => (
                    <div
                      key={task.id}
                      className={`gsap-ai-item flex items-start gap-3 px-4 py-3 transition-colors ${task.completed ? 'bg-gray-50/50' : 'hover:bg-gray-50/30'}`}
                    >
                      <button
                        onClick={() => toggle(task.id)}
                        className="mt-0.5 flex-shrink-0"
                        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                      >
                        {task.completed
                          ? <CheckCircle className="w-5 h-5 text-green-500" />
                          : <Circle className="w-5 h-5 text-gray-300 hover:text-primary transition-colors" />}
                      </button>
                      <div className="flex-grow min-w-0">
                        <p className={`text-sm font-medium ${task.completed ? 'line-through text-muted' : 'text-dark'}`}>
                          {task.task}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          {task.priority && (
                            <span className={`text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}>
                              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} priority
                            </span>
                          )}
                          {task.suggestedTimeBeforeEvent && (
                            <span className="text-xs text-muted">⏰ {task.suggestedTimeBeforeEvent}</span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => removeTask(task.id)}
                        className="flex-shrink-0 p-1 text-gray-300 hover:text-red-400 transition-colors"
                        aria-label="Remove task"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add custom task */}
      <div className="p-4 border-t border-gray-100 bg-gray-50">
        <p className="text-xs font-medium text-dark mb-2">Add a custom task</p>
        <div className="flex gap-2">
          <input
            type="text"
            value={newTask}
            onChange={e => setNewTask(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTask()}
            placeholder="e.g. Book priest / arrange honeymoon…"
            className="flex-grow px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-primary"
          />
          <button
            onClick={addTask}
            disabled={!newTask.trim()}
            className="flex items-center gap-1 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
