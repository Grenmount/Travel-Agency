import { useState, useEffect } from 'react';
import { Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NameLists() {
  const { user } = useAuth();
  const [nameLists, setNameLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Domestic'); // 'Domestic' or 'International'

  const API_URL = 'http://localhost:5000/api/namelists';

  // Fetch all name lists
  const fetchNameLists = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(API_URL, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setNameLists(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching name lists:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNameLists();
  }, []);

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this name list? This will also change the enquiry status back to Confirm.')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          fetchNameLists();
          alert('Name list deleted successfully');
        }
      } catch (error) {
        console.error('Error deleting name list:', error);
      }
    }
  };

  // Filter name lists by type
  const filteredNameLists = nameLists.filter(nl => nl.type === activeTab);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Name Lists</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('Domestic')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'Domestic'
              ? 'text-turquoise-600 border-b-2 border-turquoise-600'
              : 'text-gray-600 hover:text-turquoise-600'
          }`}
        >
          Domestic
        </button>
        <button
          onClick={() => setActiveTab('International')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'International'
              ? 'text-turquoise-600 border-b-2 border-turquoise-600'
              : 'text-gray-600 hover:text-turquoise-600'
          }`}
        >
          International
        </button>
      </div>

      {/* Name Lists Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : filteredNameLists.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No {activeTab.toLowerCase()} name lists found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-turquoise-500 text-white">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">S.No</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Booking Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Sex</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Age</th>
                  {activeTab === 'Domestic' && (
                    <th className="px-4 py-3 text-left text-sm font-semibold">Date of Birth</th>
                  )}
                  <th className="px-4 py-3 text-left text-sm font-semibold">Phone Number</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Place</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Booked By</th>
                  {activeTab === 'International' && (
                    <th className="px-4 py-3 text-left text-sm font-semibold">Remarks</th>
                  )}
                  <th className="px-4 py-3 text-left text-sm font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredNameLists.map((nameList, index) => (
                  <tr key={nameList._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{index + 1}</td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(nameList.bookingDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{nameList.name}</td>
                    <td className="px-4 py-3 text-sm">{nameList.sex}</td>
                    <td className="px-4 py-3 text-sm">{nameList.age}</td>
                    {activeTab === 'Domestic' && (
                      <td className="px-4 py-3 text-sm">
                        {new Date(nameList.dateOfBirth).toLocaleDateString('en-IN')}
                      </td>
                    )}
                    <td className="px-4 py-3 text-sm">{nameList.phoneNumber}</td>
                    <td className="px-4 py-3 text-sm">{nameList.place}</td>
                    <td className="px-4 py-3 text-sm">{nameList.bookedBy?.name || 'N/A'}</td>
                    {activeTab === 'International' && (
                      <td className="px-4 py-3 text-sm max-w-xs truncate" title={nameList.remarks}>
                        {nameList.remarks || '-'}
                      </td>
                    )}
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDelete(nameList._id)}
                          className="text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

