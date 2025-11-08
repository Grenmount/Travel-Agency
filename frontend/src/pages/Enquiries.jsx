import { useState, useEffect } from 'react';
import { Edit, Trash2, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Enquiries() {
  const { user } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEnquiry, setEditingEnquiry] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    mobileNumber: '',
    address: '',
    tour: '',
    remarks: '',
    bookingStatus: 'Enquiry'
  });
  
  // Name List Modal States
  const [showNameListTypeModal, setShowNameListTypeModal] = useState(false);
  const [showNameListForm, setShowNameListForm] = useState(false);
  const [nameListType, setNameListType] = useState(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [nameListFormData, setNameListFormData] = useState({
    name: '',
    sex: 'Male',
    age: '',
    dateOfBirth: '',
    phoneNumber: '',
    place: '',
    remarks: ''
  });

  const API_URL = 'http://localhost:5000/api/enquiries';
  const NAME_LIST_API_URL = 'http://localhost:5000/api/namelists';

  // Fetch all enquiries
  const fetchEnquiries = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(API_URL, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setEnquiries(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching enquiries:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const url = editingEnquiry ? `${API_URL}/${editingEnquiry._id}` : API_URL;
      const method = editingEnquiry ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        fetchEnquiries();
        resetForm();
        setShowForm(false);
      }
    } catch (error) {
      console.error('Error submitting enquiry:', error);
    }
  };

  // Handle edit
  const handleEdit = (enquiry) => {
    setEditingEnquiry(enquiry);
    setFormData({
      name: enquiry.name,
      mobileNumber: enquiry.mobileNumber,
      address: enquiry.address,
      tour: enquiry.tour,
      remarks: enquiry.remarks || '',
      bookingStatus: enquiry.bookingStatus
    });
    setShowForm(true);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this enquiry?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          fetchEnquiries();
        }
      } catch (error) {
        console.error('Error deleting enquiry:', error);
      }
    }
  };

  // Open Name List Type Selection Modal
  const handleOpenNameListModal = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setShowNameListTypeModal(true);
  };

  // Handle Name List Type Selection
  const handleSelectNameListType = (type) => {
    setNameListType(type);
    setShowNameListTypeModal(false);
    setShowNameListForm(true);
  };

  // Handle Name List Form Input Changes
  const handleNameListFormChange = (e) => {
    setNameListFormData({
      ...nameListFormData,
      [e.target.name]: e.target.value
    });
  };

  // Handle Name List Form Submission
  const handleNameListFormSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    if (!nameListFormData.name || !nameListFormData.age || !nameListFormData.phoneNumber || !nameListFormData.place) {
      alert('Please fill in all required fields');
      return;
    }

    if (nameListType === 'Domestic' && !nameListFormData.dateOfBirth) {
      alert('Date of Birth is required for Domestic name list');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      const dataToSend = {
        enquiryId: selectedEnquiry._id,
        type: nameListType,
        name: nameListFormData.name,
        sex: nameListFormData.sex,
        age: parseInt(nameListFormData.age),
        phoneNumber: nameListFormData.phoneNumber,
        place: nameListFormData.place
      };

      // Add type-specific fields
      if (nameListType === 'Domestic') {
        dataToSend.dateOfBirth = nameListFormData.dateOfBirth;
      } else {
        dataToSend.remarks = nameListFormData.remarks || '';
      }

      console.log('Submitting name list data:', dataToSend);

      const response = await fetch(NAME_LIST_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(dataToSend)
      });

      const data = await response.json();
      console.log('Response:', data);

      if (response.ok) {
        alert('Name list created successfully! Status changed to Booked.');
        resetNameListForm();
        fetchEnquiries();
      } else {
        alert(`Error: ${data.message || 'Failed to create name list'}`);
        console.error('Server error:', data);
      }
    } catch (error) {
      console.error('Error creating name list:', error);
      alert(`Error creating name list: ${error.message}`);
    }
  };

  // Reset Name List Form
  const resetNameListForm = () => {
    setShowNameListForm(false);
    setShowNameListTypeModal(false);
    setNameListType(null);
    setSelectedEnquiry(null);
    setNameListFormData({
      name: '',
      sex: 'Male',
      age: '',
      dateOfBirth: '',
      phoneNumber: '',
      place: '',
      remarks: ''
    });
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      mobileNumber: '',
      address: '',
      tour: '',
      remarks: '',
      bookingStatus: 'Enquiry'
    });
    setEditingEnquiry(null);
  };

  // Get row color based on booking status
  const getRowColor = (status) => {
    switch (status) {
      case 'Enquiry':
        return 'text-black';
      case 'Confirm':
        return 'text-blue-600';
      case 'Booked':
        return 'text-green-600';
      default:
        return 'text-black';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Tour Enquiries</h1>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="bg-turquoise-500 hover:bg-turquoise-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={20} />
          New Enquiry
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingEnquiry ? 'Edit Enquiry' : 'New Enquiry'}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                    placeholder="Enter customer name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="mobileNumber"
                    value={formData.mobileNumber}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                    placeholder="Enter mobile number"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  rows="2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                  placeholder="Enter address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tour <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="tour"
                  value={formData.tour}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                  placeholder="Enter tour name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Remarks
                </label>
                <textarea
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                  placeholder="Enter remarks"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Booking Status <span className="text-red-500">*</span>
                </label>
                <select
                  name="bookingStatus"
                  value={formData.bookingStatus}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                >
                  <option value="Enquiry">Enquiry</option>
                  <option value="Confirm">Confirm</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-turquoise-500 hover:bg-turquoise-600 text-white py-2 rounded-lg font-medium transition-colors"
                >
                  {editingEnquiry ? 'Update Enquiry' : 'Submit Enquiry'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Name List Type Selection Modal */}
      {showNameListTypeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-800">Select Name List Type</h2>
              <button
                onClick={resetNameListForm}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <button
                onClick={() => handleSelectNameListType('Domestic')}
                className="w-full bg-turquoise-500 hover:bg-turquoise-600 text-white py-4 rounded-lg font-semibold text-lg transition-colors"
              >
                Domestic
              </button>
              <button
                onClick={() => handleSelectNameListType('International')}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-4 rounded-lg font-semibold text-lg transition-colors"
              >
                International
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Name List Form Modal */}
      {showNameListForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-800">
                {nameListType} Name List Form
              </h2>
              <button
                onClick={resetNameListForm}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleNameListFormSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={nameListFormData.name}
                    onChange={handleNameListFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                    placeholder="Enter name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sex <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="sex"
                    value={nameListFormData.sex}
                    onChange={handleNameListFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Age <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={nameListFormData.age}
                    onChange={handleNameListFormChange}
                    required
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                    placeholder="Enter age"
                  />
                </div>

                {nameListType === 'Domestic' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date of Birth <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={nameListFormData.dateOfBirth}
                      onChange={handleNameListFormChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="phoneNumber"
                    value={nameListFormData.phoneNumber}
                    onChange={handleNameListFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Place <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="place"
                    value={nameListFormData.place}
                    onChange={handleNameListFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                    placeholder="Enter place"
                  />
                </div>
              </div>

              {nameListType === 'International' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Remarks
                  </label>
                  <textarea
                    name="remarks"
                    value={nameListFormData.remarks}
                    onChange={handleNameListFormChange}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-turquoise-500 focus:border-transparent"
                    placeholder="Enter remarks"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-turquoise-500 hover:bg-turquoise-600 text-white py-2 rounded-lg font-medium transition-colors"
                >
                  Submit Name List
                </button>
                <button
                  type="button"
                  onClick={resetNameListForm}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enquiries Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : enquiries.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No enquiries found. Click "New Enquiry" to add one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-turquoise-500 text-white">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">S.No</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Enquiry Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Mobile Number</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Taken By</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Address</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Tour</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Remarks</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Follow-Up</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Booking Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {enquiries.map((enquiry, index) => (
                  <tr key={enquiry._id} className={`hover:bg-gray-50 ${getRowColor(enquiry.bookingStatus)}`}>
                    <td className="px-4 py-3 text-sm">{index + 1}</td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(enquiry.enquiryDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{enquiry.name}</td>
                    <td className="px-4 py-3 text-sm">{enquiry.mobileNumber}</td>
                    <td className="px-4 py-3 text-sm">{enquiry.takenBy?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm max-w-xs truncate" title={enquiry.address}>
                      {enquiry.address}
                    </td>
                    <td className="px-4 py-3 text-sm">{enquiry.tour}</td>
                    <td className="px-4 py-3 text-sm max-w-xs truncate" title={enquiry.remarks}>
                      {enquiry.remarks || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm">{enquiry.followUp?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          enquiry.bookingStatus === 'Enquiry'
                            ? 'bg-gray-100 text-black'
                            : enquiry.bookingStatus === 'Confirm'
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-green-100 text-green-600'
                        }`}
                      >
                        {enquiry.bookingStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {enquiry.bookingStatus === 'Enquiry' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(enquiry)}
                            className="text-blue-600 hover:text-blue-800 p-1 hover:bg-blue-50 rounded transition-colors"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(enquiry._id)}
                            className="text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ) : enquiry.bookingStatus === 'Confirm' ? (
                        <button
                          onClick={() => handleOpenNameListModal(enquiry)}
                          className="bg-turquoise-500 hover:bg-turquoise-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                        >
                          Create Name List
                        </button>
                      ) : (
                        <button
                          disabled
                          className="bg-gray-300 text-gray-500 px-3 py-1 rounded text-xs font-medium cursor-not-allowed"
                        >
                          Name List Created
                        </button>
                      )}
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

