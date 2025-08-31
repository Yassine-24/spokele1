import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { BeatLoader } from 'react-spinners';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [votes, setVotes] = useState([]);
  const [filteredVotes, setFilteredVotes] = useState([]);
  const [filter, setFilter] = useState('all');
  const [sortNewestFirst, setSortNewestFirst] = useState(true);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };
  const API = 'http://localhost:8000';
  const beige = '#f5f1e9', navy = '#2b3a55', sage = '#88a175';

  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      try {
        const userRes = await axios.get(`${API}/users/me`, { headers });
        const votesRes = await axios.get(`${API}/users/my-votes`, { headers });
        setUser(userRes.data);
        setVotes(votesRes.data);
      } catch {
        localStorage.removeItem('token');
        navigate('/login');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [navigate]);

  // Filter + sort votes
  useEffect(() => {
    let v = [...votes];

    if (filter !== 'all') {
      v = v.filter(vote => vote.choice === filter);
    }

    if (!sortNewestFirst) {
      v.reverse();
    }

    setFilteredVotes(v);
  }, [votes, filter, sortNewestFirst]);

  const filters = ['all', 'yes', 'no', 'neutral'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: beige }}>
        <BeatLoader color={navy} />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: beige, color: navy }}>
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
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 space-y-8 pb-10">
        {/* Profile Overview */}
        <section className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h2 className="text-2xl font-semibold mb-2">@{user.username}</h2>
          <p className="text-sm text-gray-600 mb-1">Email: {user.email}</p>
          <p className="text-sm text-gray-600">Joined: {new Date(user.created_at).toLocaleDateString()}</p>
        </section>

        {/* My Votes */}
        <section className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-2">
            <h2 className="text-2xl font-semibold">My Votes</h2>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Filter Tabs */}
              {filters.map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-full text-sm border transition ${
                    filter === f
                      ? 'bg-sage text-navy font-semibold'
                      : 'bg-gray-100 hover:bg-sage/30 text-gray-700'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}

              {/* Sort toggle */}
              <button
                onClick={() => setSortNewestFirst(prev => !prev)}
                className="text-sm text-slate hover:underline underline-offset-2"
              >
                {sortNewestFirst ? 'Newest First ⬆' : 'Oldest First ⬇'}
              </button>
            </div>
          </div>

          {filteredVotes.length === 0 ? (
            <p className="text-gray-600">No votes match your current filters.</p>
          ) : (
            <div className="space-y-4">
              {filteredVotes.map((vote, idx) => (
                <div key={idx} className="border border-sage p-4 rounded-lg bg-[#fafafa]">
                  <Link
                    to={
                      vote.classroom_name
                        ? `/classroom/${vote.classroom_id}` // You'll need classroom_id in response
                        : `/global`
                    }
                    className="text-lg font-medium text-blue-800 hover:underline"
                  >
                    {vote.prompt_question}
                  </Link>
                  <p className="text-sm text-gray-600 mt-1">
                    Location: <strong>{vote.classroom_name || 'Global Prompt'}</strong>
                  </p>
                  <p className="text-sm">
                    Your Vote: <span className="font-semibold capitalize">{vote.choice}</span>
                  </p>
                  {vote.response_text && (
                    <p className="mt-1 italic text-gray-700">“{vote.response_text}”</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
