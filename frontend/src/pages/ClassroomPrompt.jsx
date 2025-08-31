// src/pages/ClassroomPrompt.jsx
import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';
import ReplyThread from '../components/ReplyThread';

export default function ClassroomPrompt() {
  const { classroom_id, prompt_id } = useParams();
  const navigate = useNavigate();
  const loader = useRef(null);

  const [promptObj, setPromptObj] = useState(null);
  const [responses, setResponses] = useState([]);
  const [user, setUser] = useState(null);

  const [vote, setVote] = useState(null);
  const [showTextArea, setShowTextArea] = useState(false);
  const [userResponse, setUserResponse] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [voteResponse, setVoteResponse] = useState(null);

  const [voteCounts, setVoteCounts] = useState({ yes: 0, no: 0, neutral: 0 });
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = localStorage.getItem('token');
  const API = 'http://localhost:8000';
  const headers = { Authorization: `Bearer ${token}` };

  const beige = '#f5f1e9', navy = '#2b3a55', sage = '#88a175';

  // fetch current user once
  useEffect(() => {
    axios.get(`${API}/users/me`, { headers })
      .then(res => setUser(res.data))
      .catch(() => setUser(null));
  }, []);

  // fetch the prompt once
  useEffect(() => {
    axios.get(`${API}/classrooms/${classroom_id}/prompts/${prompt_id}`, { headers })
      .then(res => setPromptObj(res.data))
      .catch(err => {
        console.error('Prompt fetch error', err);
        setLoadError('Prompt not found or access denied.');
      })
      .finally(() => setLoading(false));
  }, [classroom_id, prompt_id]);

  // pull out fetchResponses so we can call it after submit
  const fetchResponses = async (resetPage = false) => {
    try {
      const res = await axios.get(
        `${API}/classrooms/${classroom_id}/prompts/${prompt_id}/responses?skip=${resetPage ? 0 : page * 12}&limit=12`,
        { headers }
      );
      const all = res.data;
      setResponses(prev => (resetPage ? all : [...prev, ...all]));
      // tally votes
      const counts = { yes: 0, no: 0, neutral: 0 };
      all.forEach(r => counts[r.vote]++);
      setVoteCounts(counts);
      // detect your own response
      const yours = all.find(r => r.username === user?.username);
      if (yours) {
        setHasVoted(true);
        setSubmitted(true);
        setVote(yours.vote);
        setUserResponse(yours.content || '');
        setVoteResponse(yours);
      }
      setHasMore(all.length === 12);
    } catch {
      setHasMore(false);
    }
  };

  // fetch responses on promptObj, page, or user change
  useEffect(() => {
    if (!promptObj) return;
    fetchResponses();
  }, [promptObj, page, user]);

  // infinite scroll
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries[0].isIntersecting && hasMore && setPage(p => p + 1),
      { threshold: 1 }
    );
    if (loader.current) obs.observe(loader.current);
    return () => loader.current && obs.unobserve(loader.current);
  }, [hasMore]);

  // Submit vote
  const handleSubmit = async () => {
    if (!vote) return;
    setSubmitError(null);    // clear old errors
    setIsSubmitting(true);
    try {
      const res = await axios.post(
        `${API}/classrooms/${classroom_id}/prompts/${prompt_id}/respond`,
        { vote, content: userResponse || null },
        { headers }
      );
      setVoteResponse(res.data);
      setHasVoted(true);
      setSubmitted(true);
      setShowTextArea(false);
      setPage(0);            // reset pagination
      await fetchResponses(true);  // reload first page of responses
    } catch (err) {
      console.error('Submit error', err);
      setSubmitError(err.response?.data?.detail || 'Submit failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getVoteColor = v => (v === 'yes' ? sage : v === 'no' ? '#ef4444' : '#f59e0b');

  // show loader or load-error
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: beige }}>
        <BeatLoader color={navy} />
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600" style={{ backgroundColor: beige }}>
        <p>{loadError}</p>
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

      {/* Back + Classroom Title */}
      <div className="flex items-center max-w-3xl mx-auto px-4 py-4">
        <button onClick={() => navigate(-1)} className="text-2xl mr-4" style={{ color: navy }}>
          ←
        </button>
        <h1 className="text-3xl font-bold">Classroom {classroom_id}</h1>
      </div>

      <div className="max-w-3xl mx-auto px-4 space-y-8 pb-8">
        {/* Prompt Card */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <p className="text-2xl font-semibold mb-2">{promptObj.question}</p>
          <p className="text-sm italic text-gray-500 mb-4">
            Posted on {new Date(promptObj.created_at).toLocaleDateString()}
          </p>
          {(hasVoted || submitted) && (
            <div
              onClick={() => setShowTextArea(false)}
              className="flex justify-around p-4 rounded-lg cursor-pointer"
              style={{ backgroundColor: `${sage}33` }}
            >
              <div className="text-center">
                <span className="text-xl font-bold text-green-500">{voteCounts.yes}</span>
                <div className="text-xs text-green-500">YES</div>
              </div>
              <div className="text-center">
                <span className="text-xl font-bold text-red-500">{voteCounts.no}</span>
                <div className="text-xs text-red-500">NO</div>
              </div>
              <div className="text-center">
                <span className="text-xl font-bold text-yellow-500">{voteCounts.neutral}</span>
                <div className="text-xs text-yellow-500">NEUTRAL</div>
              </div>
            </div>
          )}
        </div>

        {/* Voting Section */}
        {!hasVoted && !submitted && (
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <p className="text-xl font-medium mb-4">Cast Your Vote</p>
            <div className="flex gap-4 mb-4">
              {['yes', 'no', 'neutral'].map(opt => {
                const sel = vote === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => setVote(opt)}
                    className="flex-1 py-3 rounded-lg font-semibold transition"
                    style={{
                      backgroundColor: sel ? sage : navy,
                      color: '#f5f1e9',
                      border: sel ? '2px solid #f5f1e9' : '2px solid transparent'
                    }}
                  >
                    {opt.toUpperCase()}
                  </button>
                );
              })}
            </div>

            {!showTextArea && vote && (
              <button onClick={() => setShowTextArea(true)} className="text-sm mb-3 hover:underline">
                + Add explanation (optional)
              </button>
            )}
            {showTextArea && (
              <textarea
                value={userResponse}
                onChange={e => setUserResponse(e.target.value)}
                placeholder="Explain (max 300 chars)…"
                maxLength={300}
                rows={3}
                className="w-full p-3 mb-4 border rounded-lg focus:outline-none"
                style={{ backgroundColor: beige }}
              />
            )}

            {vote && (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full py-3 rounded-lg"
                style={{ backgroundColor: navy, color: '#f5f1e9', opacity: isSubmitting ? 0.5 : 1 }}
              >
                {isSubmitting ? <BeatLoader size={6} color={beige} /> : 'Submit'}
              </button>
            )}

            {/* inline submit error */}
            {submitError && <p className="text-red-600 mt-2">{submitError}</p>}
          </div>
        )}

        {/* Responses List */}
        <div>
          <h2 className="text-2xl font-bold mb-4">🗣 Explanations</h2>

          {voteResponse && (
            <div className="bg-yellow-50 p-4 mb-4 border-l-4 border-yellow-400 rounded-lg">
              <p className="font-bold">Your Vote: {voteResponse.vote.toUpperCase()}</p>
              {voteResponse.content && <p>{voteResponse.content}</p>}
            </div>
          )}

          <div className="space-y-4">
           {responses.map((r, i) =>
              r.content ? (
                <div key={i} className="bg-white p-4 border border-gray-200 rounded-lg shadow">
                  <div className="flex justify-between mb-1">
                    <span className="px-2 text-xs font-semibold bg-gray-100 rounded">
                      {r.vote.toUpperCase()}
                    </span>
                    <span className="text-xs italic">@{r.username || 'anonymous'}</span>
                  </div>
                  <p>{r.content}</p>

                  {/* threaded replies for classroom */}
                  <ReplyThread
                    resp={r}
                    token={token}
                    baseUrl={`${API}/classrooms/${classroom_id}/prompts/${prompt_id}`}
                    postPathSuffix="respond"
                  />
                </div>
              ) : null
            )}
          </div>

          {hasMore && (
            <div ref={loader} className="h-16 flex items-center justify-center">
              <BeatLoader size={8} color="#999" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
