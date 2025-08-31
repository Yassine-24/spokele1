// src/components/ReplyThread.jsx
import { useState } from 'react';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';

export default function ReplyThread({ resp, token }) {
  const [open, setOpen] = useState(false);
  const [replies, setReplies] = useState(resp.replies ?? []);
  const [loading, setLoading] = useState(false);
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState('');

  const replyCount = replies.length;

  const toggleOpen = async () => {
    if (!open && replyCount === 0) {
      // load replies from server
      setLoading(true);
      try {
        const res = await axios.get(
          `http://localhost:8000/global-prompt/responses/${resp.id}/replies`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setReplies(res.data);
      } catch (err) {
        console.error('Failed to load replies', err);
      }
      setLoading(false);
    }
    setOpen(o => !o);
  };

  const handleSubmit = async () => {
    if (!replyText.trim()) return;
    try {
      const res = await axios.post(
        'http://localhost:8000/global-prompt/response',
        {
          vote: resp.vote,          // reuse the same vote as the parent
          content: replyText.trim(),
          parent_id: resp.id,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReplies(r => [...r, res.data]);
      setReplyText('');
      setReplying(false);
    } catch (err) {
      console.error('Reply failed', err);
    }
  };

  return (
    <div className="mt-2 ml-4 border-l border-gray-200 pl-4">
      <button
        className="text-sm text-blue-600 hover:underline mb-1"
        onClick={toggleOpen}
      >
        {open
          ? 'Hide replies'
          : `+ ${replyCount} ${replyCount === 1 ? 'reply' : 'replies'}`}
      </button>

      {loading && (
        <div className="py-2">
          <BeatLoader size={6} />
        </div>
      )}

      {open && (
        <div>
          {replies.map(r => (
            <div
              key={r.id}
              className="mb-2 bg-gray-50 p-2 rounded text-sm"
            >
              <div className="text-xs italic text-gray-600 mb-1">
                @{r.username || 'anonymous'}
              </div>
              <div>{r.content}</div>
            </div>
          ))}

          {replying ? (
            <div className="mt-2">
              <textarea
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                rows={2}
                placeholder="Write your reply…"
                className="w-full p-2 border rounded mb-2 focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSubmit}
                  className="px-3 py-1 bg-blue-600 text-white rounded"
                >
                  Submit
                </button>
                <button
                  onClick={() => setReplying(false)}
                  className="px-3 py-1 bg-gray-300 text-gray-800 rounded"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setReplying(true)}
              className="text-sm text-blue-600 hover:underline mt-2"
            >
              Reply
            </button>
          )}
        </div>
      )}
    </div>
  );
}
