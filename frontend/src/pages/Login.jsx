// src/pages/Login.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fadeIn, setFadeIn] = useState(false);

  // 1) If already logged in, go straight to dashboard
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  // 2) Fade-in animation
  useEffect(() => {
    setTimeout(() => setFadeIn(true), 100);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);

      const response = await axios.post(
        'http://localhost:8000/token',
        formData,
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      const token = response.data.access_token;
      if (token) {
        localStorage.setItem('token', token);
        navigate('/dashboard', { replace: true });
      } else {
        setError('Login failed: no token received.');
      }
    } catch (err) {
      console.error(err);
      setError('Login failed: invalid credentials or server error.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#fdf6ee] to-[#f4ebe3] px-4">
      <div
        className={`w-full max-w-md bg-white shadow-2xl rounded-3xl p-8 border border-[#e6ddd0] transform transition-opacity duration-700 ${
          fadeIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <h2 className="text-4xl font-extrabold text-[#1e2a38] mb-6 text-center tracking-tight">
          Welcome Back 👋
        </h2>
        {error && (
          <div className="text-red-600 text-sm mb-4 text-center">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative">
            <Mail
              className="absolute left-3 top-3.5 text-[#888]"
              size={18}
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full pl-10 p-3 border border-[#d3c4b0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2b3a55] bg-[#fffaf5] text-[#2b3a55] placeholder-[#aaa]"
              required
            />
          </div>

          <div className="relative">
            <Lock
              className="absolute left-3 top-3.5 text-[#888]"
              size={18}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full pl-10 pr-10 p-3 border border-[#d3c4b0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2b3a55] bg-[#fffaf5] text-[#2b3a55] placeholder-[#aaa]"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-[#666]"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#2b3a55] hover:bg-[#1e2a38] text-white font-semibold rounded-xl text-lg transition-colors shadow-sm"
          >
            Log In
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-[#888] text-sm mb-2">Don’t have an account?</p>
          <button
            onClick={() => navigate('/signup')}
            className="w-full py-3 bg-[#f4f4f4] hover:bg-[#ececec] text-[#2b3a55] font-medium rounded-xl border border-[#ccc] transition-all"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
