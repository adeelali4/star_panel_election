import { useState, useEffect, useMemo } from 'react';
import { voterAPI, wardAPI, voterCastAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Elections = () => {
  const { user: currentUser } = useAuth();
  const [voters, setVoters] = useState([]);
  const [allWards, setAllWards] = useState([]);
  const [selectedWardId, setSelectedWardId] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCastModal, setShowCastModal] = useState(false);
  const [selectedVoter, setSelectedVoter] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [castingVote, setCastingVote] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [serialNumberSearch, setSerialNumberSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN';
  const isWardUser = currentUser?.role === 'WARD';
  const isMember = currentUser?.role === 'MEMBER';

  // Get user's wards from localStorage
  const userWards = useMemo(() => {
    if (isAdmin) return [];
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      return userData.wardIds || [];
    }
    return [];
  }, [isAdmin]);

  // Determine which wards to show in dropdown
  const availableWards = useMemo(() => {
    if (isAdmin || isMember) {
      return allWards;
    } else if (isWardUser) {
      // Filter allWards to only include user's assigned wards
      return allWards.filter(ward => userWards.some(uw => uw === ward.id));
    }
    return [];
  }, [isAdmin, isMember, isWardUser, allWards, userWards]);

  const showDropdown = isAdmin || isMember || (isWardUser && userWards.length > 1);

  // Filter voters based on search query and serial number
  const filteredVoters = useMemo(() => {
    let result = voters;
    
    // Filter by serial number if provided
    if (serialNumberSearch.trim()) {
      const serialQuery = serialNumberSearch.trim();
      result = result.filter(voter => {
        const serial = (voter.serialNumber || '').toString();
        return serial === serialQuery || serial.startsWith(serialQuery);
      });
    }
    
    // Filter by general search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(voter => {
        const name = (voter.name || '').toLowerCase();
        const cnic = (voter.cnic || '').toLowerCase();
        const area = (voter.area || '').toLowerCase();
        
        return name.includes(query) || 
               cnic.includes(query) || 
               area.includes(query);
      });
    }
    
    return result;
  }, [voters, searchQuery, serialNumberSearch]);

  // Pagination
  const totalPages = Math.ceil(filteredVoters.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedVoters = filteredVoters.slice(startIndex, endIndex);

  // Reset to page 1 when search or ward changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, serialNumberSearch, selectedWardId]);

  useEffect(() => {
    fetchWards();
  }, []);

  useEffect(() => {
    // Auto-select first ward for WARD users with only one ward
    if (isWardUser && userWards.length === 1 && !selectedWardId) {
      setSelectedWardId(userWards[0]);
    }
    // Only auto-select for admin/member if no ward is currently selected
    else if ((isAdmin || isMember) && !selectedWardId && availableWards.length > 0) {
      setSelectedWardId(availableWards[0]?.id.toString() || '');
    }
  }, [isWardUser, isAdmin, isMember, userWards, availableWards]);

  useEffect(() => {
    if (selectedWardId) {
      fetchVotersByWard(selectedWardId);
    }
  }, [selectedWardId]);

  const fetchWards = async () => {
    try {
      const data = await wardAPI.getAll();
      setAllWards(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch wards');
      console.error(error);
      setLoading(false);
    }
  };

  const fetchVotersByWard = async (wardId) => {
    try {
      setLoading(true);
      const data = await voterAPI.getByWard(wardId);
      setVoters(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to fetch voters');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleWardChange = (e) => {
    setSelectedWardId(e.target.value);
  };

  const handleCastVote = (voter) => {
    setSelectedVoter(voter);
    setRemarks('');
    setShowCastModal(true);
  };

  const handleCloseCastModal = () => {
    setShowCastModal(false);
    setSelectedVoter(null);
    setRemarks('');
  };

  const handleSubmitCastVote = async (e) => {
    e.preventDefault();

    try {
      setCastingVote(true);
      await voterCastAPI.markVote({
        voterId: selectedVoter.id,
        remarks: remarks.trim() || undefined,
      });
      toast.success('Vote casted successfully');
      handleCloseCastModal();
      // Refresh voters list
      if (selectedWardId) {
        fetchVotersByWard(selectedWardId);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to cast vote');
    } finally {
      setCastingVote(false);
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

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return (
      <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
        <div className="flex flex-1 justify-between sm:hidden">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
        <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
              <span className="font-medium">{Math.min(endIndex, filteredVoters.length)}</span> of{' '}
              <span className="font-medium">{filteredVoters.length}</span> results
            </p>
          </div>
          <div>
            <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="sr-only">Previous</span>
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                </svg>
              </button>
              {startPage > 1 && (
                <>
                  <button
                    onClick={() => handlePageChange(1)}
                    className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20"
                  >
                    1
                  </button>
                  {startPage > 2 && <span className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-700 ring-1 ring-inset ring-gray-300">...</span>}
                </>
              )}
              {pages.map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                    currentPage === page
                      ? 'z-10 bg-gray-900 text-white focus:z-20'
                      : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20'
                  }`}
                >
                  {page}
                </button>
              ))}
              {endPage < totalPages && (
                <>
                  {endPage < totalPages - 1 && <span className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-700 ring-1 ring-inset ring-gray-300">...</span>}
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20"
                  >
                    {totalPages}
                  </button>
                </>
              )}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="sr-only">Next</span>
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                </svg>
              </button>
            </nav>
          </div>
        </div>
      </div>
    );
  };

  if (loading && allWards.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const selectedWard = availableWards.find(w => w.id.toString() === selectedWardId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Elections Management</h2>
          <p className="text-sm text-gray-500 mt-1">View voters by ward</p>
        </div>
      </div>

      {/* Ward Selector */}
      {showDropdown && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <label htmlFor="ward-select" className="block text-sm font-medium text-gray-700 mb-2">
            Select Ward
          </label>
          <select
            id="ward-select"
            value={selectedWardId}
            onChange={handleWardChange}
            className="w-full sm:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
          >
            <option value="">Choose a ward...</option>
            {availableWards.map((ward) => (
              <option key={ward.id} value={ward.id}>
                {ward.wardName} ({ward.code})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Ward Info - Show for WARD users with single ward */}
      {!showDropdown && isWardUser && userWards.length === 1 && selectedWard && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">
            {selectedWard.wardName} ({selectedWard.code})
          </h3>
          {selectedWard.description && (
            <p className="text-sm text-gray-500 mt-1">{selectedWard.description}</p>
          )}
        </div>
      )}

      {/* Voters Table */}
      {selectedWardId ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Voters in {selectedWard?.wardName || 'Selected Ward'}
                </h3>
                <p className="text-sm text-gray-500 mt-1">Total: {filteredVoters.length} voters</p>
              </div>
              
              {/* Serial Number Search */}
              <div className="w-full sm:w-40">
                <input
                  type="number"
                  value={serialNumberSearch}
                  onChange={(e) => setSerialNumberSearch(e.target.value)}
                  placeholder="Serial #"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                />
              </div>
              
              {/* Search Input */}
              <div className="w-full sm:w-64">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search voters..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                />
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Serial #</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Name</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">CNIC</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Gender</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Area</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Type</th>
                  <th className="sticky right-[100px] bg-gray-50 px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase shadow-[-4px_0_6px_-1px_rgba(0,0,0,0.1)]">Vote Status</th>
                  <th className="sticky right-0 bg-gray-50 px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase shadow-[-4px_0_6px_-1px_rgba(0,0,0,0.1)]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-4 sm:px-6 py-12 text-center text-gray-500">
                      Loading voters...
                    </td>
                  </tr>
                ) : paginatedVoters.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-4 sm:px-6 py-12 text-center text-gray-500">
                      {searchQuery ? 'No voters found matching your search' : 'No voters found in this ward'}
                    </td>
                  </tr>
                ) : (
                  paginatedVoters.map((voter) => (
                    <tr key={voter.id} className="hover:bg-gray-50">
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">{voter.serialNumber || '-'}</td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{voter.name}</div>
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700">{voter.cnic || '-'}</td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          voter.gender === 'MALE' 
                            ? 'bg-blue-100 text-blue-700' 
                            : 'bg-pink-100 text-pink-700'
                        }`}>
                          {voter.gender}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-700">{voter.area || '-'}</td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        {voter.isPotentialVoter && (
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700">
                            Potential
                          </span>
                        )}
                      </td>
                      <td className="sticky right-[100px] bg-white px-4 sm:px-6 py-4 shadow-[-4px_0_6px_-1px_rgba(0,0,0,0.1)]">
                        {voter.voter_cast ? (
                          <div className="text-sm">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">
                                ✓ Casted
                              </span>
                            </div>
                            <div className="text-xs text-gray-500">
                              {formatDateTime(voter.voter_cast.castedAt)}
                            </div>
                            <div className="text-xs text-gray-500">
                              by {voter.voter_cast.castedByUser?.firstName} {voter.voter_cast.castedByUser?.lastName}
                            </div>
                          </div>
                        ) : (
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700">
                            Not Casted
                          </span>
                        )}
                      </td>
                      <td className="sticky right-0 bg-white px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium shadow-[-4px_0_6px_-1px_rgba(0,0,0,0.1)]">
                        {!voter.voter_cast && isWardUser && (
                          <button
                            onClick={() => handleCastVote(voter)}
                            className="px-3 py-1.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-xs sm:text-sm"
                          >
                            Cast Vote
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {renderPagination()}
        </div>
      ) : (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-100 text-center">
          <div className="text-gray-400 text-5xl mb-4">🗳️</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Ward</h3>
          <p className="text-sm text-gray-500">
            {showDropdown 
              ? 'Please select a ward from the dropdown above to view voters' 
              : 'No ward assigned to your account'}
          </p>
        </div>
      )}
      
      {/* Cast Vote Modal */}
      {showCastModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Cast Vote</h3>
              <p className="text-sm text-gray-500 mt-1">
                Casting vote for: <span className="font-medium text-gray-900">{selectedVoter?.name}</span>
              </p>
            </div>
            
            <form onSubmit={handleSubmitCastVote} className="p-4 sm:p-6">
              <div className="mb-4">
                <label htmlFor="remarks" className="block text-sm font-medium text-gray-700 mb-2">
                  Remarks <span className="text-gray-400 text-xs">(Optional)</span>
                </label>
                <textarea
                  id="remarks"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Enter any remarks or notes about this vote..."
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleCloseCastModal}
                  disabled={castingVote}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={castingVote}
                  className="flex-1 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {castingVote ? 'Casting...' : 'Confirm Cast'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Elections;
