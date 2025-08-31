// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [votes, setVotes] = useState([]);

  const navigate = useNavigate();
  
  // Theme colors
  const beige = '#f5f1e9';
  const navy = '#2b3a55';
  const sage = '#88a175';
  const slate = '#4f5d78';

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      const headers = { Authorization: `Bearer ${token}` };
      try {
        // Load user profile
        const res = await axios.get('http://localhost:8000/users/me', { headers });
        setUser(res.data);

        // Load user's votes
        const vRes = await axios.get('http://localhost:8000/users/my-votes', { headers });
        setVotes(vRes.data);
      } catch {
        setError('Could not load user. Please log in again.');
        localStorage.removeItem('token');
        navigate('/login');
      }
    };
    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: beige }}>
      {/* Top Nav */}
      <nav className="bg-navy text-white p-4 rounded-lg mb-6 flex justify-center">
        <div className="space-x-4">
          {['Dashboard', 'Classes', 'Profile', 'Settings'].map((label, idx) => (
            <Link
              key={idx}
              to={`/${label.toLowerCase()}`}
              className="bg-sage hover:bg-[#6e8b5c] text-navy px-4 py-2 rounded-lg transition"
              style={{ color: navy }}
            >
              {label}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 space-y-8 pb-8">
        {error && <p className="text-red-600 text-center">{error}</p>}

        {!user ? (
          <div className="flex justify-center">
            <p className="text-lg" style={{ color: navy }}>
              Loading user info…
            </p>
          </div>
        ) : (
          <>
            {/* Welcome Card */}
            <div
              className="bg-white rounded-xl shadow-lg border p-6"
              style={{ borderColor: sage }}
            >
              <h2 className="text-3xl font-bold mb-2" style={{ color: navy }}>
                Welcome to Spokele, <span className="text-slate-700">@{user.username}</span>!
              </h2>
              <p className="text-sm text-gray-600 mb-1">{user.email}</p>
              <p className="text-sm text-gray-600">
                Member since:{' '}
                {new Date(user.created_at).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Link
                to="/classes"
                className="flex items-center justify-center py-6 rounded-lg shadow hover:shadow-lg transition transform hover:-translate-y-1 text-white font-semibold"
                style={{ backgroundColor: slate }}
              >
                My Classes
              </Link>
              <Link
                to="/global"
                className="flex items-center justify-center py-6 rounded-lg shadow hover:shadow-lg transition transform hover:-translate-y-1 text-white font-semibold"
                style={{ backgroundColor: slate }}
              >
                Global Prompt
              </Link>
              <Link
                to="/settings"
                className="flex items-center justify-center py-6 rounded-lg shadow hover:shadow-lg transition transform hover:-translate-y-1 text-white font-semibold sm:col-span-2"
                style={{ backgroundColor: sage, color: navy }}
              >
                Edit Profile
              </Link>
            </div>

            {/* Recent Activity */}
            <div
              className="bg-white rounded-xl shadow-lg border p-6"
              style={{ borderColor: sage }}
            >
              <h3 className="text-2xl font-semibold mb-2" style={{ color: navy }}>
                Recent Activity
              </h3>
              {votes.length === 0 ? (
                <p className="text-gray-600">
                  No recent activity to display. Once you cast votes or join classes, they’ll appear here.
                </p>
              ) : (
                <ul className="space-y-4">
                  {votes.map((v, idx) => (
                    <li key={idx} className="text-gray-800">
                      <span className="font-semibold">{v.choice.toUpperCase()}</span> on “{v.prompt_question}”
                      {v.classroom_name && (
                        <> in <span className="italic">{v.classroom_name}</span></>
                      )}
                      {v.response_text && (
                        <div className="ml-4 text-sm text-gray-600">“{v.response_text}”</div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
