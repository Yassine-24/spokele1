// src/pages/ClassroomView.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import ClassroomDashboard from './ClassroomDashboard';

export default function ClassroomView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  // Tabs
  const [activeTab, setActiveTab] = useState('prompts');

  // Classroom & role
  const [classroom, setClassroom] = useState(null);
  const [isCreator, setIsCreator] = useState(false);
  const [error, setError] = useState('');

  // Prompts data + UI states
  const [prompts, setPrompts] = useState([]);
  const [loadingPrompts, setLoadingPrompts] = useState(false);
  const [promptError, setPromptError] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [creatingPrompt, setCreatingPrompt] = useState(false);

  // New: search & sort prompts
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  // Fetch classroom & user
  useEffect(() => {
    (async () => {
      try {
        const [userRes, classesRes] = await Promise.all([
          axios.get('http://localhost:8000/users/me', { headers }),
          axios.get('http://localhost:8000/classrooms/me', { headers }),
        ]);
        const user = userRes.data;
        const match = classesRes.data.find(c => c.id === +id);
        if (!match) {
          setError('You are not a member of this classroom.');
          return;
        }
        setClassroom(match);
        setIsCreator(match.creator_id === user.id);
      } catch {
        setError('Something went wrong.');
      }
    })();
  }, [id]);

  // Fetch prompts when tab active
  useEffect(() => {
    if (activeTab !== 'prompts' || !classroom) return;
    (async () => {
      setLoadingPrompts(true);
      try {
        const res = await axios.get(
          `http://localhost:8000/classrooms/${id}/prompts`,
          { headers }
        );
        setPrompts(res.data);
      } catch {
        setPromptError('Could not load prompts.');
      } finally {
        setLoadingPrompts(false);
      }
    })();
  }, [classroom, activeTab]);

  // Create prompt
  const handleCreatePrompt = async e => {
    e.preventDefault();
    if (!newPrompt.trim()) {
      setPromptError('Prompt cannot be empty.');
      return;
    }
    setPromptError('');
    setCreatingPrompt(true);
    try {
      await axios.post(
        `http://localhost:8000/classrooms/${id}/prompts`,
        { question: newPrompt.trim() },
        { headers }
      );
      setNewPrompt('');
      // refresh
      const res = await axios.get(
        `http://localhost:8000/classrooms/${id}/prompts`,
        { headers }
      );
      setPrompts(res.data);
    } catch {
      setPromptError('Failed to create prompt.');
    } finally {
      setCreatingPrompt(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f5f1e9', color: '#dc2626' }}>
        <p>{error}</p>
      </div>
    );
  }
  if (!classroom) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f5f1e9', color: '#2b3a55' }}>
        <p>Loading classroom…</p>
      </div>
    );
  }

  // Apply search + sort
  const filtered = prompts
    .filter(p => p.question.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      const d1 = new Date(a.created_at), d2 = new Date(b.created_at);
      return sortOrder === 'newest' ? d2 - d1 : d1 - d2;
    });

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f5f1e9', color: '#2b3a55' }}>
      {/* Top Nav */}
      <nav className="bg-navy text-white p-4 rounded-lg mb-6 flex justify-center">
        <div className="space-x-4">
          {['Dashboard','Classes','Profile','Settings'].map((label, idx) => (
            <Link
              key={idx}
              to={`/${label.toLowerCase()}`}
              className="bg-sage hover:bg-[#6e8b5c] text-navy px-4 py-2 rounded-lg transition"
              style={{ color: '#2b3a55' }}
            >
              {label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Header + Back */}
      <div className="flex items-center px-6 py-6">
        <button onClick={() => navigate(-1)} className="mr-4 text-2xl" style={{ color: '#2b3a55' }}>←</button>
        <h1 className="text-4xl font-bold">{classroom.name}</h1>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-300 px-6">
        {['prompts', 'about', ...(isCreator ? ['dashboard'] : []), 'analytics'].map((tab) => {
          const labelMap = {
            prompts: 'Prompts',
            about: 'About',
            dashboard: 'Dashboard',
            analytics: 'Analytics',
          };

          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 -mb-px font-medium transition ${
                activeTab === tab ? 'border-b-4 text-[#2b3a55]' : 'text-gray-500 hover:text-gray-700'
              }`}
              style={{
                borderColor: activeTab === tab ? '#88a175' : 'transparent',
              }}
            >
              {labelMap[tab]}
            </button>
          );
        })}
      </div>


      <div className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Prompts Tab */}
        {activeTab==='prompts' && (
          <>
            {/* Role Banner */}
            <div className="p-5 rounded-lg shadow" style={{ backgroundColor: isCreator ? '#88a175' : '#f5e8db', color: isCreator ? '#fff' : '#2b3a55' }}>
              <h3 className="text-lg font-semibold">{isCreator ? '👑 Creator Mode' : '🎓 Student Mode'}</h3>
              <p className="text-sm mt-1">
                {isCreator
                  ? 'Craft and manage your daily prompts here.'
                  : 'Select a prompt to vote and share your thoughts.'}
              </p>
            </div>

            {/* Create Prompt */}
            {isCreator && (
              <form onSubmit={handleCreatePrompt} className="bg-white border border-gray-200 rounded-lg shadow p-6 space-y-3">
                <label className="block text-gray-700 font-medium">New Prompt</label>
                <textarea
                  value={newPrompt}
                  onChange={e => setNewPrompt(e.target.value)}
                  rows={2}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#88a175] resize-none"
                  placeholder="Type your question here…"
                />
                <div className="flex justify-between items-center">
                  {promptError && <p className="text-red-600 text-sm">{promptError}</p>}
                  <button
                    type="submit"
                    disabled={creatingPrompt}
                    className="px-5 py-2 bg-[#88a175] text-white rounded-full hover:bg-[#6e8b5c] transition disabled:opacity-50"
                  >
                    {creatingPrompt ? 'Saving…' : 'Save Prompt'}
                  </button>
                </div>
              </form>
            )}

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <input
                type="text"
                placeholder="🔍 Search prompts..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="flex-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#88a175]"
              />
              <select
                value={sortOrder}
                onChange={e => setSortOrder(e.target.value)}
                className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#88a175]"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            {/* Prompt Grid */}
            {loadingPrompts ? (
              <p>Loading prompts…</p>
            ) : filtered.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filtered.map(p => (
                  <Link
                    key={p.id}
                    to={`/class/${classroom.id}/prompts/${p.id}`}
                    className="block bg-white p-4 rounded-lg shadow hover:shadow-md transform hover:-translate-y-1 border-l-4 border-[#88a175] transition"
                  >
                    <p className="font-medium text-lg truncate">{p.question}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(p.created_at).toLocaleDateString()}, {new Date(p.created_at).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-gray-500">
                  No prompts {searchTerm ? 'match your search.' : 'yet.'}
                </p>
              </div>
            )}
          </>
        )}

        {/* About Tab */}
        {activeTab==='about' && (
          <section className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h2 className="text-2xl font-semibold mb-4">About This Class</h2>
            <p className="mb-2"><strong>Class ID:</strong> {classroom.id}</p>
            <div className="flex items-center mb-4">
              <span className="px-2 py-1 bg-gray-100 rounded mr-2">{classroom.join_code}</span>
              <button
                onClick={() => navigator.clipboard.writeText(classroom.join_code)}
                className="text-sm text-sage hover:underline"
              >
                Copy Code
              </button>
            </div>
            <div>
              <h3 className="font-medium mb-2">Members</h3>
              <ul className="list-disc list-inside space-y-1">
                {classroom.members?.map(u => (
                  <li key={u.id}>
                    {u.username} {u.id === classroom.creator_id && <span title="Creator">⭐</span>}
                  </li>
                )) || <li className="text-gray-500">No members data</li>}
              </ul>
            </div>
          </section>
        )}

        {/* Analytics Tab */}
        {activeTab==='analytics' && (
          <section className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h2 className="text-2xl font-semibold mb-4">Analytics</h2>
            <p className="text-gray-500">Coming soon: participation charts, response stats & more!</p>
          </section>
        )}
        {/* Dashboard Tab (Only for Creator) */}
        {activeTab === 'dashboard' && isCreator && (
          <ClassroomDashboard />
        )}

      </div>
    </div>
  );
}
