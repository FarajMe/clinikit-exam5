// frontend/src/pages/BookAppointmentPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/api';

export default function BookAppointmentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Extract booking info from URL search params
  const urlParams = new URLSearchParams(location.search);
  const doctorId = urlParams.get('doctorId');
  const date = urlParams.get('date');
  const startTime = urlParams.get('start');
  const endTime = urlParams.get('end');

  // Validate required params
  useEffect(() => {
    if (!doctorId || !date || !startTime || !endTime) {
      navigate('/');
      return;
    }
  }, [doctorId, date, startTime, endTime, navigate]);

  // Fetch patients on mount
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await api.get('/patients');
        setPatients(response.data);
        if (response.data.length > 0) {
          setSelectedPatientId(response.data[0].id.toString());
        }
      } catch (err) {
        setError('Failed to load patients');
        console.error(err);
      }
    };
    fetchPatients();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) {
      setError('Please select a patient');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // Combine date + time into ISO string (UTC assumed)
      const startDateTime = `${date}T${startTime}:00Z`;
      const endDateTime = `${date}T${endTime}:00Z`;

      await api.post('/appointments', {
        doctorId: parseInt(doctorId),
        patientId: parseInt(selectedPatientId),
        startTime: startDateTime,
        endTime: endDateTime,
        reason: reason || undefined
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/appointments');
      }, 1500);
    } catch (err) {
      setLoading(false);
      const message = err.response?.data?.error || 'Failed to book appointment';
      setError(message);
      console.error(err);
    }
  };

  // Find doctor name for display (optional enhancement)
  const [doctorName, setDoctorName] = useState('');
  useEffect(() => {
    if (doctorId) {
      api.get(`/doctors`).then(res => {
        const doc = res.data.find(d => d.id == doctorId);
        setDoctorName(doc ? doc.name : 'Unknown Doctor');
      }).catch(() => {});
    }
  }, [doctorId]);

  if (!doctorId || !date || !startTime || !endTime) {
    return null; // Redirect already handled
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Confirm Appointment</h1>

      {/* Booking Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h2 className="font-semibold text-blue-800 mb-2">Booking Details</h2>
        <p><span className="font-medium">Doctor:</span> {doctorName}</p>
        <p><span className="font-medium">Date:</span> {date}</p>
        <p><span className="font-medium">Time:</span> {startTime} – {endTime}</p>
      </div>

      {/* Booking Form */}
      <form onSubmit={handleSubmit} className="bg-white border rounded-lg p-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Patient
          </label>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            disabled={loading}
          >
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name} {patient.phone ? `(${patient.phone})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reason (Optional)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows="3"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="e.g., Annual checkup, follow-up..."
            disabled={loading}
          />
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-3">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 bg-green-50 border-l-4 border-green-500 p-3">
            <p className="text-green-700">Appointment booked successfully!</p>
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            disabled={loading}
          >
            Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-4 py-2 rounded-md text-white font-medium transition-colors ${
              loading
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </div>
  );
}