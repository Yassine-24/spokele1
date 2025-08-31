// src/pages/ClassroomDashboard.jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Pie } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend } from 'chart.js';
Chart.register(ArcElement, Tooltip, Legend);

export default function ClassroomDashboard() {
  const { id } = useParams();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');  // default to newest

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/classrooms/${id}/dashboard`,
          { headers }
        );
        setDashboard(res.data);
      } catch {
        setError('Could not load dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [id]);

  if (loading) return <p className="p-4 text-gray-500">Loading dashboard...</p>;
  if (error || !dashboard) return <p className="p-4 text-red-600">{error || 'Error loading dashboard.'}</p>;

  // Sort prompts before rendering
  const sortedPrompts = [...dashboard.prompts].sort((a, b) => {
    const dA = new Date(a.created_at), dB = new Date(b.created_at);
    return sortOrder === 'newest' ? dB - dA : dA - dB;
  });

  return (
    <section className="bg-gradient-to-b from-white to-gray-100 p-6 rounded-xl shadow-lg border border-gray-200">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <h2 className="text-3xl font-bold" style={{ color: '#2b3a55' }}>
          Classroom Dashboard
        </h2>
        <div className="flex flex-wrap items-center gap-4 mt-4 lg:mt-0">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value.toLowerCase())}
            placeholder="🔍 Search student..."
            className="p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#88a175]"
          />
          <select
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value)}
            className="p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#88a175]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {sortedPrompts.length === 0 ? (
        <p className="text-gray-500">No prompts have been assigned yet.</p>
      ) : (
        <div className="space-y-8">
          {sortedPrompts.map((prompt) => {
            // Filter student list by search
            const responses = prompt.responses.filter(r =>
              r.username.toLowerCase().includes(search)
            );
            const total = responses.length;
            const responded = responses.filter(r => r.has_responded).length;
            const notResponded = total - responded;

            const data = {
              labels: ['Responded', 'No Response'],
              datasets: [{
                data: [responded, notResponded],
                backgroundColor: ['#88a175', '#f87171'],
                borderColor: ['#88a175', '#f87171'],
                borderWidth: 1,
              }],
            };

            return (
              <div
                key={prompt.id}
                className="bg-white rounded-lg p-6 shadow-md hover:shadow-xl transform hover:-translate-y-1 transition duration-300 border-l-4 border-[#88a175]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                  <h3 className="text-xl font-semibold" style={{ color: '#2b3a55' }}>
                    {prompt.question}
                  </h3>
                  <span className="text-sm text-gray-500">
                    {new Date(prompt.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Pie Chart */}
                  <div className="md:col-span-1 flex justify-center items-center">
                    <Pie data={data} />
                  </div>

                  {/* Student List */}
                  <ul className="md:col-span-2 list-none space-y-2 max-h-64 overflow-y-auto">
                    {responses.map((resp, i) => (
                      <li
                        key={i}
                        className={`flex items-center space-x-2 text-sm ${
                          resp.has_responded ? 'text-green-700' : 'text-red-600'
                        }`}
                      >
                        <span>
                          {resp.has_responded ? '✔️' : '❌'}
                        </span>
                        <span>{resp.username}</span>
                      </li>
                    ))}
                    {responses.length === 0 && (
                      <li className="text-gray-500">No students match your search.</li>
                    )}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
