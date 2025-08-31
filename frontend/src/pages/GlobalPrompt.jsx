// src/pages/GlobalPrompt.jsx
import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';
import ReplyThread from '../components/ReplyThread';

export default function GlobalPrompt() {
  const [user, setUser] = useState(null);
  const [promptObj, setPromptObj] = useState(null);
  const [voteCounts, setVoteCounts] = useState({ yes: 0, no: 0, neutral: 0 });
  const [responses, setResponses] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [vote, setVote] = useState(null);
  const [showTextArea, setShowTextArea] = useState(false);
  const [userResponse, setUserResponse] = useState('');
  const [error, setError] = useState(null);
  const [voteResponse, setVoteResponse] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const loader = useRef(null);
  const token = localStorage.getItem('token');

  // Color scheme
  const beige = '#f5f1e9',
    navy = '#2b3a55',
    sage = '#88a175';

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showDetails) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [showDetails]);

  // 1) Fetch prompt metadata on mount (and reset state for new prompt)
  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        const res = await axios.get('http://localhost:8000/global-prompt', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPromptObj(res.data);
        setVoteCounts(res.data.vote_counts || { yes: 0, no: 0, neutral: 0 });

        // Reset UI state for new prompt
        setResponses([]);
        setPage(0);
        setHasMore(true);
        setHasVoted(false);
        setSubmitted(false);
        setVote(null);
        setShowTextArea(false);
        setUserResponse('');
        setError(null);
        setVoteResponse(null);
        setShowDetails(false);
      } catch {
        setPromptObj(null);
      }
    };
    fetchPrompt();
  }, [token]);

  // 2) Fetch current user on mount
  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    axios
      .get('http://localhost:8000/users/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => setUser(res.data))
      .catch(() => setUser(null));
  }, [token]);

  // 3) Once promptObj & user are known, restore saved vote or fetch from API
  useEffect(() => {
    if (!user || !promptObj) return;
    const voteKey = `globalPromptVote_${user.id}_${promptObj.id}`;
    const contentKey = `globalPromptContent_${user.id}_${promptObj.id}`;
    const storedVote = localStorage.getItem(voteKey);
    const storedContent = localStorage.getItem(contentKey) || '';

    if (storedVote) {
      setVoteResponse({ vote: storedVote, content: storedContent });
      setHasVoted(true);
      setVote(storedVote);
      setSubmitted(true);
      return;
    }
    axios
      .get('http://localhost:8000/global-prompt/response', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => {
        if (res.data) {
          setVoteResponse(res.data);
          setHasVoted(true);
          setVote(res.data.vote);
          setSubmitted(true);
          localStorage.setItem(voteKey, res.data.vote);
          if (res.data.content) localStorage.setItem(contentKey, res.data.content);
        }
      })
      .catch(() => {});
  }, [user, promptObj, token]);

  // 4) Fetch paginated responses
  useEffect(() => {
    if (!promptObj) return;
    const fetchResponses = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/global-prompt/responses?skip=${page * 12}&limit=12`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = res.data;
        setResponses(prev => (page === 0 ? data : [...prev, ...data]));
        if (data.length < 12) setHasMore(false);
      } catch {
        setHasMore(false);
      }
    };
    fetchResponses();
  }, [page, promptObj, token]);

  // 5) Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore) setPage(prev => prev + 1);
      },
      { threshold: 1 }
    );
    if (loader.current) observer.observe(loader.current);
    return () => loader.current && observer.unobserve(loader.current);
  }, [hasMore]);

  // 6) Handle vote submission
  const handleSubmit = async () => {
    if (!vote || userResponse.length > 300 || !promptObj) return;
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await axios.post(
        'http://localhost:8000/global-prompt/response',
        { vote, content: userResponse.trim() || null },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setVoteResponse(res.data);
      setSubmitted(true);
      setHasVoted(true);
      const voteKey = `globalPromptVote_${user.id}_${promptObj.id}`;
      const contentKey = `globalPromptContent_${user.id}_${promptObj.id}`;
      localStorage.setItem(voteKey, vote);
      if (res.data.content) localStorage.setItem(contentKey, res.data.content);

      // refresh tallies & responses
      const pRes = await axios.get('http://localhost:8000/global-prompt', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVoteCounts(pRes.data.vote_counts || { yes: 0, no: 0, neutral: 0 });
      const rRes = await axios.get(
        `http://localhost:8000/global-prompt/responses?skip=0&limit=12`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResponses(rRes.data);
      setPage(0);
      setHasMore(rRes.data.length === 12);
    } catch (err) {
      setError(err.response?.data?.detail || 'Submit failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const ownRespEntry = user ? responses.find(r => r.user_id === user.id) : null;
  const otherResponses = ownRespEntry
    ? responses.filter(r => r.user_id !== user.id)
    : responses;

  // Determine color for vote text in modal
  const getVoteColor = (v) => {
    if (v === 'yes') return sage;
    if (v === 'no') return '#ef4444';
    if (v === 'neutral') return '#f59e0b';
    return navy;
  };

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

      <div className="max-w-3xl mx-auto space-y-8 px-4">
        {/* Prompt Section */}
        <div className="bg-white p-6 rounded-lg shadow-md border border-[#e0e0e0]">
          <p className="text-2xl font-semibold mb-2" style={{ color: navy }}>
            {promptObj?.question || 'Loading…'}
          </p>
          <p className="text-sm italic text-[#666] mb-4">
            Answer the question above to contribute to our global discussion. NOTE: Use the context cards to help you formulate your response.
          </p>
          {(hasVoted || submitted) && (
            <div
              onClick={() => setShowDetails(true)}
              className="flex justify-around p-4 rounded-lg cursor-pointer"
              style={{ backgroundColor: `${sage}33` }}
            >
              <div className="text-center">
                <span className="text-xl font-bold" style={{ color: '#10b981' }}>
                  {voteCounts.yes}
                </span>
                <div className="text-xs" style={{ color: '#10b981' }}>
                  YES
                </div>
              </div>
              <div className="text-center">
                <span className="text-xl font-bold" style={{ color: '#ef4444' }}>
                  {voteCounts.no}
                </span>
                <div className="text-xs" style={{ color: '#ef4444' }}>
                  NO
                </div>
              </div>
              <div className="text-center">
                <span className="text-xl font-bold" style={{ color: '#f59e0b' }}>
                  {voteCounts.neutral}
                </span>
                <div className="text-xs" style={{ color: '#f59e0b' }}>
                  NEUTRAL
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Voting Section */}
        {!hasVoted && !submitted && (
          <div
            className="bg-beige p-6 rounded-lg shadow-md border border-[#d0c6a1]"
            ref={loader}
          >
            <p className="text-xl font-medium mb-4" style={{ color: '#2a3d47' }}>
              Cast Your Vote:
            </p>

            <div className="flex gap-4 mb-4">
              {['yes', 'no', 'neutral'].map((opt) => {
                let textColor = '';
                if (opt === 'yes') textColor = '#f5f1e9';
                else if (opt === 'no') textColor = '#f5f1e9';
                else textColor = '#f5f1e9';

                const isSelected = vote === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => setVote(opt)}
                    className="flex-1 py-3 rounded-lg font-semibold transition"
                    style={{
                      backgroundColor: isSelected ? '#9bad8b' : '#4c5d75',
                      color: textColor,
                      border: isSelected ? `2px solid ${textColor}` : '2px solid transparent',
                    }}
                  >
                    {opt.toUpperCase()}
                  </button>
                );
              })}
            </div>

            {vote && !showTextArea && (
              <button
                onClick={() => setShowTextArea(true)}
                className="text-sm mb-4"
                style={{ color: '#2a3d47' }}
              >
                + Add explanation (optional)
              </button>
            )}

            {vote && showTextArea && (
              <div className="relative mb-4">
                <button
                  onClick={() => setShowTextArea(false)}
                  className="absolute top-1 right-1 text-[#888] hover:text-[#2a3d47]"
                  aria-label="Close explanation box"
                >
                  ✕
                </button>
                <textarea
                  value={userResponse}
                  onChange={(e) => setUserResponse(e.target.value)}
                  placeholder="Explain (max 300 chars)…"
                  maxLength={300}
                  rows={3}
                  className="w-full p-3 border rounded-lg mb-4 focus:outline-none"
                  style={{
                    borderColor: '#4c5d75',
                    backgroundColor: '#f5f1e9',
                    color: '#1f2937',
                    resize: 'none',
                  }}
                />
              </div>
            )}

            {vote && (
              <>
                <button
                  onClick={handleSubmit}
                  disabled={!vote || isSubmitting}
                  className="inline-flex items-center gap-2 justify-center w-full px-5 py-3 rounded-lg transition"
                  style={{
                    backgroundColor: '#4c5d75',
                    color: '#f5f1e9',
                    opacity: !vote || isSubmitting ? 0.5 : 1,
                  }}
                >
                  {isSubmitting && <BeatLoader size={6} color="#1f2937" />}
                  {!isSubmitting && 'Submit'}
                </button>
                {error && (
                  <p className="text-red-600 mt-2 text-sm">{error}</p>
                )}
              </>
            )}
          </div>
        )}

        {/* Post-Vote Button */}
        {submitted && vote && (
          <div
            onClick={() => setShowDetails(true)}
            className="bg-[#9aceb1] border-l-4 border-[#88a175] p-4 rounded-l-lg cursor-pointer"
          >
            <p className="text-[#f5f1e9] font-medium">
              ✅ You voted <strong>{vote.toUpperCase()}</strong>. Press to see what you said.
            </p>
          </div>
        )}

        {/* Responses List */}
        <div>
          <h2 className="text-2xl font-bold mb-4" style={{ color: navy }}>
            🗣 Explanations
          </h2>
          {ownRespEntry && (
            <div className="bg-[#fff7ed] border-l-4 border-[#f97316] p-4 rounded-l-lg mb-4">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-bold uppercase" style={{ color: '#d97706' }}>
                  Your Vote: {ownRespEntry.vote.toUpperCase()}
                </span>
                <span className="text-xs italic" style={{ color: '#555' }}>
                  @you
                </span>
              </div>
              {ownRespEntry.content && (
                <p className="text-navy">{ownRespEntry.content}</p>
              )}
            </div>
          )}
          <div className="space-y-4">
            {otherResponses.map((r, i) =>
              r.content ? (
                <div
                  key={r.id || i}
                  className="bg-white border border-[#e0e0e0] p-4 rounded-lg shadow-sm"
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold bg-[#f3f4f6] px-2 py-1 rounded-full">
                      {r.vote?.toUpperCase() || 'N/A'}
                    </span>
                    <span className="text-xs italic" style={{ color: '#777' }}>
                      @{r.username || 'anonymous'}
                    </span>
                  </div>
                  <p className="text-navy">{r.content}</p>
                  {/* threaded replies */}
                  <ReplyThread resp={r} token={token} />
                </div>
              ) : null
            )}
          </div>
          {hasMore && (
            <div className="h-16 flex items-center justify-center mt-6">
              <BeatLoader size={10} color="#999" />
            </div>
          )}
        </div>
      </div>

      {/* Vote Details Modal */}
      {showDetails && voteResponse && (
        <div
          className="fixed inset-0 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)', zIndex: 1000 }}
          onClick={() => setShowDetails(false)}
        >
          <div
            className="relative bg-white rounded-2xl p-6"
            style={{
              width: '300px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              borderLeft: `6px solid ${sage}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setShowDetails(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-navy"
              aria-label="Close"
            >
              ✕
            </button>

            {/* Vote Text */}
            <p
              className="text-lg font-bold uppercase mb-2 text-center"
              style={{ color: getVoteColor(voteResponse.vote) }}
            >
              {voteResponse.vote.toUpperCase()}
            </p>

            {/* Optional Explanation */}
            {voteResponse.content ? (
              <p className="text-sm text-center" style={{ color: navy }}>
                {voteResponse.content}
              </p>
            ) : (
              <p className="text-sm italic text-center text-gray-600">
                No explanation provided.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Helper to find the current user's response (not used outside render)
function ownRespEntry(responses, user) {
  return user ? responses.find(r => r.user_id === user.id) : null;
}
