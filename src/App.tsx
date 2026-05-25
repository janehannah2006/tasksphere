/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, CheckCircle2, Circle, AlertCircle, Loader2, Sparkles } from "lucide-react";
import type { Task } from "./types";

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskName, setTaskName] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const API = "/api/tasks";

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await fetch(API);
      if (!res.ok) throw new Error("Failed to fetch tasks");
      const data = await res.json();
      setTasks(data);
      setError(null);
    } catch (err) {
      setError("Unable to load tasks. Please try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!taskName.trim() || !taskDesc.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: taskName, description: taskDesc }),
      });

      if (!res.ok) throw new Error("Failed to add task");
      
      const newTask = await res.json();
      setTasks((prev) => [...prev, newTask]);
      setTaskName("");
      setTaskDesc("");
      setError(null);
    } catch (err) {
      setError("Failed to add task. Please try again.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteTask = async (id: number) => {
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete task");
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setError(null);
    } catch (err) {
      setError("Failed to delete task.");
      console.error(err);
    }
  };

  const toggleTask = async (id: number) => {
    try {
      const res = await fetch(`${API}/${id}`, { method: "PUT" });
      if (!res.ok) throw new Error("Failed to update task");
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
      );
      setError(null);
    } catch (err) {
      setError("Failed to update task.");
      console.error(err);
    }
  };

  return (
    <div id="app-root" className="min-h-screen w-full bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-800 flex items-center justify-center p-6 md:p-12 overflow-hidden font-sans">
      <div className="bg-white w-full max-w-5xl h-full min-h-[600px] md:h-[700px] rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row overflow-hidden border border-white/20">
        
        {/* Sidebar / Input Section */}
        <aside className="w-full md:w-5/12 p-8 md:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-gray-100 bg-white">
          <div className="space-y-8">
            <header>
              <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                Tasks <span className="text-indigo-600">.</span>
              </h1>
              <p className="text-gray-400 mt-2 font-medium">Manage your daily workflow.</p>
            </header>

            <form onSubmit={addTask} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Task Name</label>
                <input 
                  type="text" 
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="e.g. Design Review" 
                  className="w-full px-5 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-gray-300 outline-none text-zinc-900 font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Description</label>
                <textarea 
                  rows={4} 
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="What needs to be done?" 
                  className="w-full px-5 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-gray-300 outline-none resize-none text-zinc-900"
                ></textarea>
              </div>
              
              {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-wide">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              <button 
                type="submit"
                disabled={submitting || !taskName.trim() || !taskDesc.trim()}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-200 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Task"}
              </button>
            </form>
          </div>

          <div className="hidden md:flex items-center gap-3 text-sm font-medium text-gray-500 mt-8">
            <div className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse"></div>
            Server active on Port 3000
          </div>
        </aside>

        {/* Main Section / Task List */}
        <main className="w-full md:w-7/12 bg-gray-50/50 p-8 md:p-10 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-gray-400">Current Progress</h2>
            <div className="bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              {tasks.filter(t => !t.completed).length} Active
            </div>
          </div>

          <div id="task-list-container" className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                <span className="text-xs font-bold uppercase tracking-widest">Syncing Tasks...</span>
              </div>
            ) : tasks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-10 bg-white/40 border-2 border-dashed border-gray-200 rounded-[2rem]">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-indigo-200" />
                </div>
                <h3 className="font-bold text-gray-900">All clear!</h3>
                <p className="text-gray-400 text-sm mt-1 mb-6">Your task sphere is currently empty.</p>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layoutTarget="container"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex items-start gap-4 transition-all hover:shadow-md ${task.completed ? "opacity-60" : ""}`}
                  >
                    <button 
                      onClick={() => toggleTask(task.id)}
                      className={`mt-1 h-6 w-6 rounded-lg transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                        task.completed 
                          ? "bg-indigo-600 text-white" 
                          : "border-2 border-gray-200 hover:border-indigo-400"
                      }`}
                    >
                      {task.completed && <CheckCircle2 className="w-4 h-4 stroke-[3]" />}
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-bold text-gray-900 leading-tight truncate ${task.completed ? "line-through text-gray-400" : ""}`}>
                        {task.name}
                      </h3>
                      <p className={`text-gray-500 text-sm mt-1 line-clamp-2 ${task.completed ? "text-gray-300" : ""}`}>
                        {task.description}
                      </p>
                      
                      <div className="flex gap-4 mt-4">
                        <button 
                          onClick={() => toggleTask(task.id)}
                          className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-md transition-colors cursor-pointer ${
                            task.completed 
                              ? "text-indigo-600 bg-indigo-50 hover:bg-indigo-100" 
                              : "text-green-600 bg-green-50 hover:bg-green-100"
                          }`}
                        >
                          {task.completed ? "Undo" : "Complete"}
                        </button>
                        <button 
                          onClick={() => deleteTask(task.id)}
                          className="text-[10px] font-bold uppercase tracking-widest text-red-400 hover:text-red-600 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>

          <div className="mt-auto pt-6 flex flex-col sm:flex-row justify-between items-center border-t border-gray-100 text-[10px] font-bold uppercase tracking-widest text-gray-400 gap-2">
            <span>TaskSphere v1.0.0 Stable</span>
            <span className="text-indigo-400">React & Express Integrated</span>
          </div>
        </main>
      </div>
    </div>
  );
}
