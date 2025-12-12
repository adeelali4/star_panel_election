import { useState, useEffect } from 'react';
import { voterCastAPI } from '../services/api';
import { toast } from 'react-toastify';

const MyCastedVoters = () => {
  const [castedVoters, setCastedVoters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyCastedVoters();
  }, []);

  const fetchMyCastedVoters = async () => {
    try {
      setLoading(true);
      const data = await voterCastAPI.getMyCastedVoters();
      setCastedVoters(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to fetch casted voters');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">My Casted Voters</h2>
          <p className="text-sm text-gray-500 mt-1">View all voters you have marked as voted</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Total: </span>
          <span className="px-3 py-1 bg-gray-900 text-white text-sm font-semibold rounded-full">
            {castedVoters.length}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading casted voters...</p>
        </div>
      ) : castedVoters.length === 0 ? (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-100 text-center">
          <div className="text-gray-400 text-5xl mb-4">📋</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Casted Voters Yet</h3>
          <p className="text-sm text-gray-500">
            You haven't marked any voters as voted yet.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">#</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Voter Name</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">CNIC</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Ward</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Area</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Gender</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Casted At</th>
                  <th className="sticky right-0 bg-gray-50 px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider shadow-[-4px_0_6px_-1px_rgba(0,0,0,0.1)]">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {castedVoters.map((cast, index) => (
                  <tr key={cast.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {index + 1}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{cast.voter?.name || '-'}</div>
                      {cast.voter?.isPotentialVoter && (
                        <span className="inline-block mt-1 px-2 py-0.5 text-xs font-semibold rounded-full bg-purple-100 text-purple-700">
                          Potential
                        </span>
                      )}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {cast.voter?.cnic || '-'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{cast.voter?.ward?.wardName || '-'}</div>
                      <div className="text-xs text-gray-500">{cast.voter?.ward?.code || ''}</div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {cast.voter?.area || '-'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        cast.voter?.gender === 'MALE' || cast.voter?.gender === 'Male'
                          ? 'bg-blue-100 text-blue-700' 
                          : 'bg-pink-100 text-pink-700'
                      }`}>
                        {cast.voter?.gender || '-'}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {formatDateTime(cast.castedAt)}
                    </td>
                    <td className="sticky right-0 bg-white px-4 sm:px-6 py-4 text-sm text-gray-700 shadow-[-4px_0_6px_-1px_rgba(0,0,0,0.1)]">
                      <div className="max-w-xs">
                        {cast.remarks || '-'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCastedVoters;
