import { useState, useEffect } from 'react';
import { voterCastAPI, wardAPI } from '../services/api';
import { toast } from 'react-toastify';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overall'); // 'overall' or 'potential'
  const [wards, setWards] = useState([]);
  const [selectedWard, setSelectedWard] = useState(''); // '' means all wards

  useEffect(() => {
    fetchWards();
  }, []);

  useEffect(() => {
    fetchStats();
  }, [selectedWard]);

  const fetchWards = async () => {
    try {
      const data = await wardAPI.getAll();
      setWards(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to fetch wards');
      console.error(error);
    }
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await voterCastAPI.getDetailedStats(selectedWard || undefined);
      setStats(data);
    } catch (error) {
      toast.error('Failed to fetch statistics');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  if (!stats || !stats.overall) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  const { overall, wardWise } = stats;

  // Overall voter data for pie chart
  const overallPieData = [
    { name: 'Casted', value: overall?.castedVoters || 0, color: '#10b981' },
    { name: 'Remaining', value: overall?.remainingVoters || 0, color: '#ef4444' },
  ];

  // Potential voter data for pie chart
  const potentialPieData = [
    { name: 'Casted', value: overall?.castedPotentialVoters || 0, color: '#3b82f6' },
    { name: 'Remaining', value: overall?.remainingPotentialVoters || 0, color: '#f59e0b' },
  ];

  // Ward-wise data for bar chart
  const wardBarData = wardWise?.map(ward => ({
    name: ward.wardCode,
    casted: ward.castedVoters,
    remaining: ward.remainingVoters,
    turnout: parseFloat(ward.turnoutPercentage),
  })) || [];

  const wardPotentialBarData = wardWise?.map(ward => ({
    name: ward.wardCode,
    casted: ward.castedPotentialVoters,
    remaining: ward.remainingPotentialVoters,
    turnout: parseFloat(ward.potentialVoterTurnoutPercentage),
  })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Election Dashboard</h2>
        <p className="text-sm text-gray-500">Real-time voting statistics and analytics</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-2">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('overall')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'overall'
                ? 'border-gray-900 text-gray-900'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Overall Voters
          </button>
          <button
            onClick={() => setActiveTab('potential')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'potential'
                ? 'border-gray-900 text-gray-900'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Potential Voters
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Ward:</label>
          <select
            value={selectedWard}
            onChange={(e) => setSelectedWard(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent min-w-[200px]"
          >
            <option value="">All Wards</option>
            {wards.map((ward) => (
              <option key={ward.id} value={ward.id}>
                {ward.wardName} ({ward.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Overall Voters Tab */}
      {activeTab === 'overall' && (
        <>
          {/* Overall Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Total Voters</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{overall?.totalVoters?.toLocaleString()}</p>
                </div>
                <div className="text-4xl">👥</div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Casted Votes</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">{overall?.castedVoters?.toLocaleString() || '0'}</p>
                </div>
                <div className="text-4xl">✅</div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Remaining</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">{overall?.remainingVoters?.toLocaleString() || '0'}</p>
                </div>
                <div className="text-4xl">⏳</div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Turnout</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">{overall?.turnoutPercentage || '0'}%</p>
                </div>
                <div className="text-4xl">📊</div>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Overall Voter Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={overallPieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) => `${name}: ${value.toLocaleString()} (${(percent * 100).toFixed(1)}%)`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {overallPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Progress Bar Style */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Voting Progress</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-700">Overall Turnout</span>
                    <span className="font-semibold text-gray-900">{overall?.turnoutPercentage || '0'}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                      className="bg-gradient-to-r from-green-500 to-green-600 h-4 rounded-full transition-all duration-500"
                      style={{ width: `${overall?.turnoutPercentage || 0}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Casted: {overall?.castedVoters?.toLocaleString() || '0'}</span>
                    <span>Remaining: {overall?.remainingVoters?.toLocaleString() || '0'}</span>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-4">Quick Stats</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Voters</span>
                      <span className="text-sm font-semibold text-gray-900">{overall?.totalVoters?.toLocaleString() || '0'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Votes Cast</span>
                      <span className="text-sm font-semibold text-green-600">{overall?.castedVoters?.toLocaleString() || '0'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Pending</span>
                      <span className="text-sm font-semibold text-red-600">{overall?.remainingVoters?.toLocaleString() || '0'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Ward-wise Bar Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ward-wise Voting Statistics</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={wardBarData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="casted" fill="#10b981" name="Casted Votes" />
                <Bar dataKey="remaining" fill="#ef4444" name="Remaining Votes" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Ward-wise Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Detailed Ward Statistics</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Ward</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Casted</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Remaining</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Turnout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {wardWise?.map((ward) => (
                    <tr key={ward.wardId} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{ward.wardName}</div>
                          <div className="text-xs text-gray-500">{ward.wardCode}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{ward?.totalVoters?.toLocaleString() || '0'}</td>
                      <td className="px-6 py-4 text-sm font-medium text-green-600">{ward?.castedVoters?.toLocaleString() || '0'}</td>
                      <td className="px-6 py-4 text-sm font-medium text-red-600">{ward?.remainingVoters?.toLocaleString() || '0'}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                          {ward?.turnoutPercentage || '0'}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Potential Voters Tab */}
      {activeTab === 'potential' && (
        <>
          {/* Potential Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Total Potential</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{overall?.totalPotentialVoters?.toLocaleString() || '0'}</p>
                </div>
                <div className="text-4xl">⭐</div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Casted</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">{overall?.castedPotentialVoters?.toLocaleString() || '0'}</p>
                </div>
                <div className="text-4xl">✅</div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Remaining</p>
                  <p className="text-3xl font-bold text-orange-600 mt-2">{overall?.remainingPotentialVoters?.toLocaleString() || '0'}</p>
                </div>
                <div className="text-4xl">⏳</div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Turnout</p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">{overall?.potentialVoterTurnoutPercentage || '0'}%</p>
                </div>
                <div className="text-4xl">📊</div>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Potential Voter Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={potentialPieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) => `${name}: ${value.toLocaleString()} (${(percent * 100).toFixed(1)}%)`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {potentialPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Progress Bar */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Potential Voter Progress</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-700">Potential Turnout</span>
                    <span className="font-semibold text-gray-900">{overall?.potentialVoterTurnoutPercentage || '0'}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-500"
                      style={{ width: `${overall?.potentialVoterTurnoutPercentage || 0}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Casted: {overall?.castedPotentialVoters?.toLocaleString() || '0'}</span>
                    <span>Remaining: {overall?.remainingPotentialVoters?.toLocaleString() || '0'}</span>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-4">Quick Stats</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Potential</span>
                      <span className="text-sm font-semibold text-gray-900">{overall?.totalPotentialVoters?.toLocaleString() || '0'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Votes Cast</span>
                      <span className="text-sm font-semibold text-blue-600">{overall?.castedPotentialVoters?.toLocaleString() || '0'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Pending</span>
                      <span className="text-sm font-semibold text-orange-600">{overall?.remainingPotentialVoters?.toLocaleString() || '0'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Ward-wise Bar Chart for Potential Voters */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ward-wise Potential Voter Statistics</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={wardPotentialBarData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="casted" fill="#3b82f6" name="Casted Potential" />
                <Bar dataKey="remaining" fill="#f59e0b" name="Remaining Potential" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Ward-wise Table for Potential Voters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Detailed Potential Voter Statistics by Ward</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Ward</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Casted</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Remaining</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Turnout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {wardWise?.map((ward) => (
                    <tr key={ward.wardId} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{ward.wardName}</div>
                          <div className="text-xs text-gray-500">{ward.wardCode}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{ward?.totalPotentialVoters?.toLocaleString() || '0'}</td>
                      <td className="px-6 py-4 text-sm font-medium text-blue-600">{ward?.castedPotentialVoters?.toLocaleString() || '0'}</td>
                      <td className="px-6 py-4 text-sm font-medium text-orange-600">{ward?.remainingPotentialVoters?.toLocaleString() || '0'}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700">
                          {ward?.potentialVoterTurnoutPercentage || '0'}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
