import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { 
  CheckCircle2, CircleDashed, Play, Plus, 
  LogOut, Mail, Lock, User as UserIcon, Shield, 
  FolderKanban, LayoutTemplate, Briefcase, Eye, EyeOff, X, Settings, ArrowLeft, Send, Check, ChevronDown, BookOpen, GraduationCap, ClipboardCheck, Edit3
} from 'lucide-react';

const API_URL = 'http://127.0.0.1:5000'; 

function MultiSelect({ options, selected, setSelected }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const toggleAll = () => {
    if (selected.length === options.length) {
      setSelected([]);
    } else {
      setSelected(options.map(member => member.id));
    }
  };

  const toggleMember = (id) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(item => item !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full h-full" ref={dropdownRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-full px-4 border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-semibold cursor-pointer flex items-center justify-between shadow-sm hover:border-indigo-400 hover:bg-white focus:ring-2 focus:ring-indigo-100 transition-all"
      >
        <span className="truncate text-sm">
          {selected.length === 0 ? "Assign to Students..." : `${selected.length} Selected`}
        </span>
        <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-2 space-y-1 animate-in fade-in zoom-in-95 duration-150">
          <div className="max-h-56 overflow-y-auto custom-scrollbar">
            {options.length > 0 && (
              <div onClick={toggleAll} className="flex items-center gap-3 p-2.5 bg-slate-50 hover:bg-indigo-50 rounded-lg cursor-pointer transition-colors border border-slate-100 mb-2 mx-1 mt-1">
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${selected.length === options.length ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white'}`}>
                  {selected.length === options.length && <Check size={10} className="text-white font-bold" />}
                </div>
                <span className="text-sm font-black text-indigo-700 tracking-tight uppercase">Select All Students</span>
              </div>
            )}

            {options.length > 0 ? (
              options.map(member => (
                <div 
                  key={member.id} 
                  onClick={() => toggleMember(member.id)}
                  className="flex items-center gap-3 p-2.5 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors mx-1"
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${selected.includes(member.id) ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white'}`}>
                    {selected.includes(member.id) && <Check size={10} className="text-white font-bold" />}
                  </div>
                  <span className="text-sm font-semibold text-slate-700 capitalize">{member.name}</span>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-slate-400 font-medium italic">No students registered yet.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [role, setRole] = useState(localStorage.getItem('role')); 
  const [view, setView] = useState(token ? 'dashboard' : 'landing');

  const handleLogin = (newToken, userRole) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('role', userRole);
    setToken(newToken);
    setRole(userRole);
    setView('dashboard');
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    setRole(null);
    setView('landing');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-indigo-100 selection:text-indigo-900">
      {view !== 'dashboard' ? <AuthFlow view={view} setView={setView} onAuth={handleLogin} /> : <Dashboard token={token} role={role} onLogout={handleLogout} />}
    </div>
  );
}

function AuthFlow({ view, setView, onAuth }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
  
    const submit = async (e) => {
      e.preventDefault();
      setLoading(true);
      try {
        if (view === 'admin-login' || view === 'member-login') {
          const res = await axios.post(`${API_URL}/login`, { email, password });
          if (view === 'admin-login' && res.data.role !== 'admin') {
            setError('Access Denied. Use Instructor Portal.');
            setLoading(false); return;
          }
          onAuth(res.data.token, res.data.role);
        } else {
          await axios.post(`${API_URL}/signup`, { name, email, password });
          alert('Account created! Please log in.');
          setView('member-login');
        }
      } catch (err) { setError(`Authentication failed. Check your credentials.`); } finally { setLoading(false); }
    };
  
    return (
      <div className="flex min-h-screen bg-white">
        <div className="hidden lg:flex w-1/2 bg-slate-900 items-center justify-center p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/50 to-slate-900 z-0"></div>
          <div className="relative z-10 text-white max-w-lg">
            <div className="bg-white/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md border border-white/20">
               <GraduationCap size={32} className="text-indigo-300" />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight mb-4">EduFlow Pro</h1>
            <p className="text-lg text-slate-300 font-medium leading-relaxed">Advanced Task Assignment & Management designed specifically for modern educational workspaces.</p>
          </div>
        </div>
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50 lg:bg-white">
          <div className="w-full max-w-md">
            {view === 'landing' ? (
              <div className="space-y-6">
                <div className="mb-10">
                   <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome to EduFlow</h2>
                   <p className="text-slate-500 font-medium">Select your portal to continue.</p>
                </div>
                <button onClick={() => setView('admin-login')} className="w-full p-5 border border-slate-200 bg-white rounded-2xl hover:border-indigo-500 hover:shadow-md transition-all flex items-center gap-5 group">
                  <div className="bg-indigo-50 p-3.5 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors text-indigo-600"><Shield size={24}/></div>
                  <div className="text-left"><h3 className="text-lg font-bold text-slate-800">Instructor Portal</h3><p className="text-slate-500 text-sm font-medium mt-0.5">Manage workspaces & assign tasks</p></div>
                </button>
                <button onClick={() => setView('member-login')} className="w-full p-5 border border-slate-200 bg-white rounded-2xl hover:border-emerald-500 hover:shadow-md transition-all flex items-center gap-5 group">
                  <div className="bg-emerald-50 p-3.5 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-colors text-emerald-600"><UserIcon size={24}/></div>
                  <div className="text-left"><h3 className="text-lg font-bold text-slate-800">Student Portal</h3><p className="text-slate-500 text-sm font-medium mt-0.5">View assignments & submit work</p></div>
                </button>
              </div>
            ) : (
              <div className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
                <button onClick={() => setView('landing')} className="mb-6 flex items-center gap-2 text-slate-400 font-semibold hover:text-indigo-600 transition-colors"><ArrowLeft size={16}/> Back</button>
                <form onSubmit={submit} className="space-y-5">
                  <div className="mb-8">
                     <h2 className="text-3xl font-bold text-slate-900 capitalize tracking-tight">{view.replace('-', ' ')}</h2>
                     <p className="text-slate-500 text-sm font-medium mt-1">Enter your credentials to securely access your account.</p>
                  </div>
                  {error && <p className="text-red-600 font-semibold text-sm bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}
                  {view === 'member-signup' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                      <input className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all" placeholder="John Doe" onChange={e => setName(e.target.value)} required />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                    <input className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all" type="email" placeholder="student@university.edu" onChange={e => setEmail(e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Password</label>
                    <div className="relative">
                      <input className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all" type={showPassword ? 'text' : 'password'} placeholder="••••••••" onChange={e => setPassword(e.target.value)} required />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600 transition-colors">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
                    </div>
                  </div>
                  <button className={`w-full py-3.5 mt-2 text-white rounded-xl font-bold shadow-md transition-all active:scale-[0.98] ${view === 'admin-login' ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'}`}>
                    {loading ? 'Processing...' : 'Continue to Portal'}
                  </button>
                  {view.includes('member') && (
                    <div className="text-center pt-4">
                      <button type="button" onClick={() => setView(view === 'member-login' ? 'member-signup' : 'member-login')} className="text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors">
                        {view === 'member-login' ? "New Student? Create an account" : "Already registered? Sign in"}
                      </button>
                    </div>
                  )}
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

function Dashboard({ token, role, onLogout }) {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignees, setNewTaskAssignees] = useState([]); 
  const [newTaskPriority, setNewTaskPriority] = useState('Medium'); // Updated Defaults
  
  const [isProjectModalOpen, setProjectModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [isSubmissionModalOpen, setSubmissionModalOpen] = useState(false);
  const [taskToSubmit, setTaskToSubmit] = useState(null);
  const [submissionNotes, setSubmissionNotes] = useState('');

  const [isProfileModalOpen, setProfileModalOpen] = useState(false);
  const [profileData, setProfileData] = useState({ name: '', email: '', password: '' });

  // NEW: State for Edit Assignees Modal
  const [isEditAssigneesModalOpen, setEditAssigneesModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [editAssigneesList, setEditAssigneesList] = useState([]);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchData();
    fetchProfile();
  }, []);

  useEffect(() => {
    if (selectedProject) fetchTeamMembers();
  }, [selectedProject]);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API_URL}/projects`, { headers });
      setProjects(res.data);
      if(res.data.length > 0 && !selectedProject) selectProject(res.data[0].id);
    } catch (err) {}
  };

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API_URL}/profile`, { headers });
      setProfileData({ ...profileData, name: res.data.name, email: res.data.email });
    } catch (err) {}
  };

  const fetchTeamMembers = async () => {
    try {
      const res = await axios.get(`${API_URL}/users`, { headers });
      setTeamMembers(res.data);
    } catch (err) {}
  };

  const selectProject = async (id) => {
    setSelectedProject(id);
    try {
      const res = await axios.get(`${API_URL}/projects/${id}/tasks`, { headers });
      setTasks(res.data);
    } catch(err) {}
  };

  const submitProject = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/projects`, { name: newProjectName }, { headers });
      setNewProjectName('');
      setProjectModalOpen(false);
      fetchData();
    } catch (err) { alert("Access Denied."); }
  };

  const submitProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/profile`, profileData, { headers });
      alert("Profile updated successfully");
      setProfileModalOpen(false);
    } catch (err) { alert("Error updating profile. Email may be in use."); }
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!selectedProject || !newTaskTitle.trim()) return;
    try {
      await axios.post(`${API_URL}/projects/${selectedProject}/tasks`, { 
        title: newTaskTitle,
        assigned_ids: newTaskAssignees,
        priority: newTaskPriority
      }, { headers });
      setNewTaskTitle('');
      setNewTaskAssignees([]);
      setNewTaskPriority('Medium');
      
      const res = await axios.get(`${API_URL}/projects/${selectedProject}/tasks`, { headers });
      setTasks(res.data);
    } catch (err) { 
      console.error(err);
      alert("Error assigning task. Check backend."); 
    }
  };

  const updateTaskStatus = async (taskId, newStatus, subNotes = null) => {
    try {
      const payload = { status: newStatus };
      if (subNotes !== null) payload.submission_notes = subNotes;
      await axios.put(`${API_URL}/tasks/${taskId}`, payload, { headers });
      
      const res = await axios.get(`${API_URL}/projects/${selectedProject}/tasks`, { headers });
      setTasks(res.data);
    } catch (err) { console.error(err); }
  };

  const handleFinalSubmission = async (e) => {
    e.preventDefault();
    await updateTaskStatus(taskToSubmit.id, 'done', submissionNotes);
    setSubmissionModalOpen(false);
    setSubmissionNotes('');
    setTaskToSubmit(null);
  };

  // NEW: Function to save edited assignees
  const saveEditedAssignees = async (e) => {
    e.preventDefault();
    try {
        await axios.put(`${API_URL}/tasks/${taskToEdit.id}/assignees`, {
            assigned_ids: editAssigneesList
        }, { headers });
        setEditAssigneesModalOpen(false);
        setTaskToEdit(null);
        // Refresh the list to show new names
        const res = await axios.get(`${API_URL}/projects/${selectedProject}/tasks`, { headers });
        setTasks(res.data);
    } catch (err) { console.error("Failed to update assignees", err); }
  }

  const renderColumn = (title, statusKey, icon, borderAccent) => {
    const columnTasks = tasks.filter(t => t.status === statusKey);
    return (
      <div className={`flex-1 flex flex-col bg-slate-100/50 rounded-2xl border border-slate-200 overflow-hidden min-w-[320px] shadow-sm`}>
        <div className={`p-4 bg-white border-b border-slate-200 border-t-4 ${borderAccent} flex items-center justify-between`}>
          <div className="flex items-center gap-2.5">
            {icon}
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">{title}</h3>
          </div>
          <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2.5 py-0.5 rounded-full">{columnTasks.length}</span>
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto space-y-3 min-h-[500px]">
          {columnTasks.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-40 text-slate-400 opacity-60">
               <LayoutTemplate size={32} className="mb-3" strokeWidth={1.5}/>
               <span className="text-xs font-semibold uppercase tracking-widest">No Tasks</span>
             </div>
          ) : (
            columnTasks.map(task => {
              const isCompleted = statusKey === 'done';
              return (
                <div key={task.id} className={`p-4 rounded-xl border bg-white shadow-sm transition-all group relative ${isCompleted ? 'opacity-70 border-slate-200' : 'border-slate-200 hover:border-indigo-300 hover:shadow-md'}`}>
                  <div className="flex flex-col gap-2.5">
                    <div className="flex justify-between items-start">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider w-max ${task.priority === 'Hard' ? 'bg-red-50 text-red-600' : task.priority === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                        {task.priority}
                      </span>
                      <div className="flex gap-2 items-center">
                        {/* EDIT BUTTON FOR ADMINS ONLY */}
                        {role === 'admin' && !isCompleted && (
                            <button 
                              onClick={() => { setTaskToEdit(task); setEditAssigneesList(task.assigned_ids || []); setEditAssigneesModalOpen(true); }}
                              className="text-slate-300 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Edit Assigned Students"
                            >
                                <Edit3 size={14} />
                            </button>
                        )}
                        {isCompleted && <CheckCircle2 size={16} className="text-emerald-500" />}
                      </div>
                    </div>
                    
                    <p className={`font-semibold text-slate-800 text-sm leading-snug ${isCompleted ? 'line-through text-slate-500' : ''}`}>{task.title}</p>
                    
                    {task.assigned_names && task.assigned_names.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {task.assigned_names.map((name, i) => (
                          <div key={i} className="flex items-center gap-1 text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100/50 capitalize">
                             <UserIcon size={10}/> {name}
                          </div>
                        ))}
                      </div>
                    )}
                    {(!task.assigned_names || task.assigned_names.length === 0) && role === 'admin' && (
                        <div className="text-[10px] text-red-400 font-semibold italic flex items-center gap-1">
                            ⚠️ Not assigned to any student
                        </div>
                    )}

                    {isCompleted && task.submission_notes && (
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-600 italic mt-1">
                        <span className="font-semibold text-slate-500 not-italic block mb-1 uppercase text-[9px] tracking-widest">Submitted Work:</span>
                        "{task.submission_notes}"
                      </div>
                    )}
                    
                    <div className="flex gap-2 mt-2">
                      {statusKey === 'todo' && <button onClick={() => updateTaskStatus(task.id, 'progress')} className="w-full bg-indigo-50 text-indigo-700 p-2 rounded-lg text-xs font-bold hover:bg-indigo-600 hover:text-white transition-colors">Start Task</button>}
                      {statusKey === 'progress' && <button onClick={() => { setTaskToSubmit(task); setSubmissionModalOpen(true); }} className="w-full bg-emerald-50 text-emerald-700 p-2 rounded-lg text-xs font-bold hover:bg-emerald-600 hover:text-white transition-colors">Submit Work</button>}
                      {statusKey === 'done' && <button onClick={() => updateTaskStatus(task.id, 'progress')} className="w-full bg-slate-50 text-slate-500 p-2 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors">Re-open</button>}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-sm"><BookOpen size={20} className="text-white" /></div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">EduFlow<span className="text-indigo-600">.</span>Pro</h1>
        </div>
        
        <div className="flex items-center gap-5">
          <div className={`px-3 py-1.5 rounded-lg border font-bold text-[11px] uppercase tracking-wider shadow-sm ${role === 'admin' ? 'bg-indigo-50 border-indigo-100 text-indigo-700' : 'bg-emerald-50 border-emerald-100 text-emerald-700'}`}>
            {role === 'admin' ? 'Lead Instructor' : 'Student'}
          </div>
          <button onClick={() => setProfileModalOpen(true)} className="text-slate-400 hover:text-indigo-600 transition-colors flex items-center gap-1.5 text-sm font-semibold">
            <Settings size={18}/>
          </button>
          <button onClick={onLogout} className="text-slate-400 hover:text-red-600 transition-colors flex items-center gap-1.5 text-sm font-semibold">
            <LogOut size={16}/> <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* NEW WELCOME BANNER */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-800 py-6 px-6 lg:px-8 border-b border-indigo-950">
          <div className="max-w-[1400px] mx-auto flex items-center gap-4 text-white">
              <div className="bg-white/10 p-3 rounded-full border border-white/20 backdrop-blur-md">
                 <UserIcon size={28} className="text-indigo-200"/>
              </div>
              <div>
                 <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-0.5">Welcome back,</p>
                 <h2 className="text-2xl font-black capitalize tracking-tight">{profileData.name || 'User'}</h2>
              </div>
          </div>
      </div>

      <main className="flex-1 p-6 lg:p-8 max-w-[1400px] w-full mx-auto flex flex-col gap-6">
        {/* TOP CONTROLS */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <div className="relative w-full sm:w-72">
              <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <select 
                className="w-full pl-10 pr-10 py-3 bg-white border border-slate-200 rounded-xl font-semibold text-slate-800 shadow-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none appearance-none cursor-pointer text-sm"
                value={selectedProject || ''} 
                onChange={(e) => selectProject(e.target.value)}
              >
                {projects.length === 0 ? <option value="" disabled>No Workspaces Available</option> : projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
            </div>
            {role === 'admin' && (
              <button onClick={() => setProjectModalOpen(true)} className="w-full sm:w-auto bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 shadow-sm transition-all flex items-center justify-center gap-2 text-sm whitespace-nowrap">
                <Plus size={16} /> New Workspace
              </button>
            )}
          </div>
          
          <div className="flex gap-4 w-full md:w-auto justify-end bg-white px-5 py-2.5 rounded-xl border border-slate-200 shadow-sm">
             <div className="flex flex-col pr-4 border-r border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Tasks</span>
                <span className="text-lg font-black text-slate-800 leading-tight">{tasks.length}</span>
             </div>
             <div className="flex flex-col pl-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completed</span>
                <span className="text-lg font-black text-emerald-600 leading-tight">{tasks.filter(t=>t.status === 'done').length}</span>
             </div>
          </div>
        </div>

        {selectedProject ? (
          <div className="flex flex-col gap-6">
            {role === 'admin' && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <form onSubmit={createTask} className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-5">
                     <input type="text" placeholder="Describe the assignment..." className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all text-sm" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} required />
                  </div>
                  <div className="md:col-span-3 h-12">
                     <MultiSelect options={teamMembers} selected={newTaskAssignees} setSelected={setNewTaskAssignees} />
                  </div>
                  <div className="md:col-span-2 relative h-12">
                    <select className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 appearance-none transition-all cursor-pointer text-sm" value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value)}>
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                    </select>
                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                  </div>
                  <div className="md:col-span-2 h-12">
                     <button className="w-full h-12 bg-indigo-600 text-white rounded-xl font-bold shadow-sm hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 text-sm active:scale-95">
                       <Plus size={16} /> Create Task
                     </button>
                  </div>
                </form>
              </div>
            )}

            <div className="flex flex-col lg:flex-row gap-6 items-start">
              {renderColumn('Pending Assignments', 'todo', <ClipboardCheck size={18} className="text-slate-400"/>, 'border-t-slate-300')}
              {renderColumn('Work In Progress', 'progress', <Play size={18} className="text-amber-500" fill="currentColor"/>, 'border-t-amber-400')}
              {renderColumn('Submitted & Verified', 'done', <CheckCircle2 size={18} className="text-emerald-500" />, 'border-t-emerald-500')}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-3xl bg-slate-50 p-12 mt-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6 text-indigo-200">
               <LayoutTemplate size={48} strokeWidth={1.5}/>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">No Active Workspace</h2>
            <p className="text-slate-500 text-sm text-center max-w-md">Select an existing workspace from the dropdown above or create a new one to begin managing educational tasks.</p>
          </div>
        )}
      </main>

      {/* EDIT ASSIGNEES MODAL */}
      {isEditAssigneesModalOpen && taskToEdit && (
         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
           <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                 <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><UserIcon size={18} className="text-indigo-600"/> Edit Assignees</h3>
                 <button onClick={() => { setEditAssigneesModalOpen(false); setTaskToEdit(null); }} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={20} /></button>
             </div>
             <form onSubmit={saveEditedAssignees} className="p-6">
               <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Updating Assignment For:</p>
               <p className="font-semibold text-slate-800 mb-6 bg-slate-50 p-3 rounded-lg border border-slate-100">{taskToEdit.title}</p>
               
               <div className="h-12 mb-16">
                  <MultiSelect options={teamMembers} selected={editAssigneesList} setSelected={setEditAssigneesList} />
               </div>

               <div className="flex gap-3 justify-end mt-4">
                   <button type="button" onClick={() => { setEditAssigneesModalOpen(false); setTaskToEdit(null); }} className="px-5 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors text-sm">Cancel</button>
                   <button type="submit" className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-sm hover:bg-indigo-700 transition-all text-sm">Save Assignees</button>
               </div>
             </form>
           </div>
         </div>
      )}

      {/* SUBMISSION MODAL */}
      {isSubmissionModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Send size={18} className="text-indigo-600"/> Submit Assignment</h3>
                <button onClick={() => { setSubmissionModalOpen(false); setTaskToSubmit(null); }} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={20} /></button>
            </div>
            <div className="p-6">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Work Summary / Links</label>
              <textarea autoFocus rows="5" className="w-full p-4 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 mb-6 text-sm font-medium text-slate-700" placeholder="Paste links to documents, code, or summarize your completed work..." value={submissionNotes} onChange={e => setSubmissionNotes(e.target.value)} required />
              <div className="flex gap-3 justify-end">
                  <button onClick={() => setSubmissionModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors text-sm">Cancel</button>
                  <button onClick={handleFinalSubmission} className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-bold shadow-sm hover:bg-emerald-700 transition-all text-sm">Submit for Review</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROJECT MODAL */}
      {isProjectModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-lg font-bold text-slate-800">Create New Workspace</h3>
                 <button onClick={() => setProjectModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
              </div>
              <div className="mb-6">
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Workspace Name</label>
                 <input autoFocus className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none font-semibold text-slate-800 text-sm" placeholder="e.g., Spring 2026 CS101..." value={newProjectName} onChange={e => setNewProjectName(e.target.value)} required />
              </div>
              <div className="flex gap-3 justify-end">
                  <button onClick={() => setProjectModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors text-sm">Cancel</button>
                  <button onClick={submitProject} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-sm hover:bg-indigo-700 transition-colors text-sm">Initialize</button>
              </div>
          </div>
        </div>
      )}

      {/* PROFILE MODAL */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Settings size={18} className="text-indigo-600"/> Profile Settings</h3>
                 <button onClick={() => setProfileModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={20} /></button>
              </div>
              <form onSubmit={submitProfileUpdate} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                    <input className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none font-semibold text-slate-800 text-sm" value={profileData.name} onChange={e => setProfileData({...profileData, name: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                    <input className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none font-semibold text-slate-800 text-sm" value={profileData.email} onChange={e => setProfileData({...profileData, email: e.target.value})} required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">New Password <span className="text-[10px] text-slate-400 font-medium normal-case">(leave blank to keep current)</span></label>
                    <input className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none font-semibold text-slate-800 text-sm" type="password" placeholder="••••••••" onChange={e => setProfileData({...profileData, password: e.target.value})} />
                  </div>
                  <div className="flex gap-3 justify-end pt-4">
                      <button type="button" onClick={() => setProfileModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors text-sm">Cancel</button>
                      <button type="submit" className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-sm hover:bg-indigo-700 transition-colors text-sm">Save Changes</button>
                  </div>
              </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;