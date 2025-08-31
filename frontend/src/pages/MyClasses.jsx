// src/pages/MyClasses.jsx
import { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';

export default function MyClasses() {
  const [classes, setClasses] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [userId, setUserId] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  // Theme colors
  const beige = '#fdf6ee';
  const navy = '#2b3a55';
  const sage = '#88a175';
  const slateButton = '#4f5d78';
  const slateHover = '#3f4a6b';
  const lightBorder = '#d3c4b0';

  useEffect(() => {
    const fetch = async () => {
      try {
        const userRes = await axios.get('http://localhost:8000/users/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUserId(userRes.data.id);

        const res = await axios.get('http://localhost:8000/classrooms/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setClasses(res.data);
      } catch (err) {
        console.error(err);
        navigate('/login');
      }
    };
    fetch();
  }, [token, navigate]);

  const handleCreate = async () => {
    try {
      const res = await axios.post(
        'http://localhost:8000/classrooms/create',
        { name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setClasses((prev) => [...prev, res.data]);
      setShowCreate(false);
      setName('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoin = async () => {
    try {
      const res = await axios.post(
        `http://localhost:8000/classrooms/join?code=${code}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setClasses((prev) => [...prev, res.data]);
      setShowJoin(false);
      setCode('');
    } catch (err) {
      alert('Invalid code');
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: beige }}>
      {/* Top Nav */}
      <nav
        className="bg-navy text-white p-4 rounded-lg mb-6 flex justify-center"
        style={{ margin: '0 1rem' }}
      >
        <div className="space-x-4">
          {['Dashboard', 'Classes', 'Profile', 'Settings'].map((label, idx) => (
            <Link
              key={idx}
              to={`/${label.toLowerCase()}`}
              className="bg-sage hover:bg-[#6e8b5c] text-navy px-4 py-2 rounded-lg transition" style={{ color: navy }}
            >
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <main className="p-6 max-w-3xl mx-auto space-y-6">
        {/* Header & Actions */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold" style={{ color: navy }}>
            🎓 My Classes
          </h1>
          <div className="space-x-2">
            <button
              onClick={() => setShowJoin(true)}
              className="px-4 py-2 rounded-lg font-semibold transition"
              style={{ backgroundColor: slateButton, color: '#fff' }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = slateHover)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = slateButton)
              }
            >
              Join
            </button>
            <button
              onClick={() => setShowCreate(true)}
              className="px-4 py-2 rounded-lg font-semibold transition"
              style={{ backgroundColor: slateButton, color: '#fff' }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = slateHover)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = slateButton)
              }
            >
              Create
            </button>
          </div>
        </div>

        {/* Class Cards */}
        <div className="grid sm:grid-cols-2 gap-4">
          {classes.map((cls) => (
            <div
              key={cls.id}
              onClick={() => navigate(`/class/${cls.id}`)}
              className="cursor-pointer bg-white border p-4 rounded-lg shadow-md hover:shadow-lg hover:bg-[#fdfaf4] transition"
              style={{ borderColor: lightBorder }}
            >
              <h2 className="text-xl font-semibold mb-1" style={{ color: navy }}>
                {cls.name}
              </h2>
              <p className="text-sm text-[#5c6b74]">
                Join Code:{' '}
                <span className="font-mono" style={{ color: navy }}>
                  {cls.join_code}
                </span>
              </p>
              {cls.creator_id === userId && (
                <span
                  className="text-xs text-white bg-slate-700 px-2 py-1 rounded-full mt-2 inline-block"
                  style={{ backgroundColor: slateButton }}
                >
                  You are the creator
                </span>
              )}
            </div>
          ))}
        </div>
      </main>

      {/* Create/Join Modals */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="bg-white p-6 rounded-xl w-full max-w-sm shadow-lg"
              style={{ border: `1px solid ${lightBorder}` }}
            >
              <h2 className="text-lg font-semibold mb-4" style={{ color: navy }}>
                Create a Class
              </h2>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Class Name"
                className="w-full p-2 mb-4 rounded border focus:outline-none"
                style={{ borderColor: lightBorder }}
              />
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => setShowCreate(false)}
                  className="text-sm transition"
                  style={{ color: navy }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  className="bg-slate-700 text-white px-4 py-2 rounded transition"
                  style={{ backgroundColor: slateButton }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = slateHover)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = slateButton)
                  }
                >
                  Create
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showJoin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="bg-white p-6 rounded-xl w-full max-w-sm shadow-lg"
              style={{ border: `1px solid ${lightBorder}` }}
            >
              <h2 className="text-lg font-semibold mb-4" style={{ color: navy }}>
                Join a Class
              </h2>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter Join Code"
                className="w-full p-2 mb-4 rounded border focus:outline-none"
                style={{ borderColor: lightBorder }}
              />
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => setShowJoin(false)}
                  className="text-sm transition"
                  style={{ color: navy }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleJoin}
                  className="bg-slate-700 text-white px-4 py-2 rounded transition"
                  style={{ backgroundColor: slateButton }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = slateHover)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = slateButton)
                  }
                >
                  Join
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
