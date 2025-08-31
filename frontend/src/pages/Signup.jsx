// src/pages/Signup.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react';
import { BeatLoader } from 'react-spinners';

export default function Signup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [strength, setStrength] = useState('');
  const [fadeIn, setFadeIn] = useState(false);

  // 1) Redirect if already logged in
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

  const handlePasswordChange = (val) => {
    setPassword(val);
    if (val.length < 6) {
      setStrength('Weak');
    } else if (/[A-Z]/.test(val) && /\d/.test(val)) {
      setStrength('Strong');
    } else {
      setStrength('Medium');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setIsSubmitting(true);
      await axios.post('http://localhost:8000/signup', {
        email,
        password,
        username,
      });

      // Auto-login after signup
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
        setError('Signup succeeded, but login failed.');
      }
    } catch (err) {
      console.error(err);
      setError('Signup failed. Email might already be in use.');
    } finally {
      setIsSubmitting(false);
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
          Create Account
        </h2>
        {error && (
          <div className="text-red-600 text-sm mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative">
            <User
              className="absolute left-3 top-3.5 text-[#888]"
              size={18}
            />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full pl-10 p-3 border border-[#d3c4b0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2b3a55] bg-[#fffaf5] text-[#2b3a55] placeholder-[#aaa]"
              required
            />
          </div>

          <div className="relative">
            <Mail
              className="absolute left-3 top-3.5 text-[#888]"
              size={18}
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              placeholder="Password"
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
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
            {strength && (
              <p
                className={`text-sm mt-1 ${
                  strength === 'Strong'
                    ? 'text-green-600'
                    : strength === 'Medium'
                    ? 'text-yellow-600'
                    : 'text-red-600'
                }`}
              >
                Strength: {strength}
              </p>
            )}
          </div>

          <div className="relative">
            <Lock
              className="absolute left-3 top-3.5 text-[#888]"
              size={18}
            />
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full pl-10 p-3 border border-[#d3c4b0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2b3a55] bg-[#fffaf5] text-[#2b3a55] placeholder-[#aaa]"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 flex items-center justify-center gap-2 bg-[#2b3a55] hover:bg-[#1e2a38] text-white font-semibold rounded-xl text-lg transition-colors shadow-sm"
            disabled={isSubmitting}
          >
            {isSubmitting && <BeatLoader size={6} color="#ffffff" />}
            {isSubmitting ? 'Signing Up...' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm">
          Already have an account?{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-[#2b3a55] font-semibold hover:underline"
          >
            Log In
          </button>
        </p>
      </div>
    </div>
  );
}
