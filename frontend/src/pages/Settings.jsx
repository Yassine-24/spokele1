import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { BeatLoader } from 'react-spinners';

export default function Settings() {
  const [user, setUser] = useState(null);
  const [infoForm, setInfoForm] = useState({ username: '', email: '' });
  const [passForm, setPassForm] = useState({ current: '', new: '', confirm: '' });

  const [loading, setLoading] = useState(true);
  const [infoSaving, setInfoSaving] = useState(false);
  const [passSaving, setPassSaving] = useState(false);

  const [infoError, setInfoError] = useState('');
  const [infoSuccess, setInfoSuccess] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const API = 'http://localhost:8000';
  const headers = { Authorization: `Bearer ${token}` };

  const beige = '#f5f1e9', navy = '#2b3a55', sage = '#88a175', slate = '#4f5d78';

  useEffect(() => {
    axios.get(`${API}/users/me`, { headers })
      .then(res => {
        setUser(res.data);
        setInfoForm({ username: res.data.username, email: res.data.email });
      })
      .catch(() => {
        localStorage.removeItem('token');
        navigate('/login');
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const saveInfo = async e => {
    e.preventDefault();
    setInfoError('');
    setInfoSuccess('');
    setInfoSaving(true);
    try {
      await axios.put(
        `${API}/users/me`,
        { username: infoForm.username, email: infoForm.email },
        { headers }
      );
      setInfoSuccess('Profile updated.');
    } catch (err) {
      setInfoError(err.response?.data?.detail || 'Failed to save.');
    } finally {
      setInfoSaving(false);
    }
  };

  const savePassword = async e => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');
    if (passForm.new !== passForm.confirm) {
      setPassError('New and confirm must match.');
      return;
    }
    setPassSaving(true);
    try {
      await axios.put(
        `${API}/users/me/password`,
        {
          current_password: passForm.current,
          new_password: passForm.new
        },
        { headers }
      );
      setPassSuccess('Password changed.');
      setPassForm({ current: '', new: '', confirm: '' });
    } catch (err) {
      setPassError(err.response?.data?.detail || 'Failed to change password.');
    } finally {
      setPassSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: beige }}>
        <BeatLoader color={navy} />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: beige, color: navy }}>
      {/* Nav */}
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

      <main className="max-w-3xl mx-auto px-4 space-y-8 pb-10">
        {/* Edit Info */}
        <section className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h2 className="text-2xl font-semibold mb-4" style={{ color: navy }}>
            Account Info
          </h2>
          <form onSubmit={saveInfo} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Username</label>
              <input
                type="text"
                value={infoForm.username}
                onChange={e => setInfoForm(f => ({ ...f, username: e.target.value }))}
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-sage"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={infoForm.email}
                onChange={e => setInfoForm(f => ({ ...f, email: e.target.value }))}
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-sage"
              />
            </div>
            {infoError && <p className="text-red-600 text-sm">{infoError}</p>}
            {infoSuccess && <p className="text-green-600 text-sm">{infoSuccess}</p>}
            <button
              type="submit"
              disabled={infoSaving}
              className="px-6 py-2 bg-navy text-white rounded-full font-medium hover:bg-slate transition disabled:opacity-50"
            >
              {infoSaving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h2 className="text-2xl font-semibold mb-4" style={{ color: navy }}>
            Change Password
          </h2>
          <form onSubmit={savePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Current Password</label>
              <input
                type="password"
                value={passForm.current}
                onChange={e => setPassForm(f => ({ ...f, current: e.target.value }))}
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-sage"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">New Password</label>
              <input
                type="password"
                value={passForm.new}
                onChange={e => setPassForm(f => ({ ...f, new: e.target.value }))}
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-sage"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Confirm New Password</label>
              <input
                type="password"
                value={passForm.confirm}
                onChange={e => setPassForm(f => ({ ...f, confirm: e.target.value }))}
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-sage"
              />
            </div>
            {passError && <p className="text-red-600 text-sm">{passError}</p>}
            {passSuccess && <p className="text-green-600 text-sm">{passSuccess}</p>}
            <button
              type="submit"
              disabled={passSaving}
              className="px-6 py-2 bg-navy text-white rounded-full font-medium hover:bg-slate transition disabled:opacity-50"
            >
              {passSaving ? 'Updating…' : 'Change Password'}
            </button>
          </form>
        </section>

        {/* Logout */}
        <section className="bg-white p-6 rounded-lg shadow border border-gray-200 text-right">
          <button
            onClick={handleLogout}
            className="px-5 py-2 bg-red-600 text-white rounded-full font-medium hover:bg-red-700 transition"
          >
            Log Out
          </button>
        </section>
      </main>
    </div>
  );
}
