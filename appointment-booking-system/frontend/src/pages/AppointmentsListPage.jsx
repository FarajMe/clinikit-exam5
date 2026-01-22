// frontend/src/pages/AppointmentsListPage.jsx
import { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function AppointmentsListPage() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [filterDoctorId, setFilterDoctorId] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cancelingId, setCancelingId] = useState(null);
  const [showConfirm, setShowConfirm] = useState(null);

  // Set default date to today
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setFilterDate(today);
  }, []);

  // Fetch reference data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [doctorsRes, patientsRes] = await Promise.all([
          api.get('/doctors'),
          api.get('/patients')
        ]);
        setDoctors(doctorsRes.data);
        setPatients(patientsRes.data);
        if (doctorsRes.data.length > 0) {
          setFilterDoctorId(doctorsRes.data[0].id.toString());
        }
      } catch (err) {
        console.error('Failed to load reference data', err);
      }
    };
    fetchData();
  }, []);

  // Fetch appointments when filters change
  useEffect(() => {
    if (!filterDoctorId || !filterDate) return;

    const fetchAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { doctorId: filterDoctorId, date: filterDate };
        const response = await api.get('/appointments', { params });
        setAppointments(response.data);
      } catch (err) {
        setError('Failed to load appointments');
        setAppointments([]);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [filterDoctorId, filterDate]);

  const handleCancel = async (appointmentId) => {
    setCancelingId(appointmentId);
    try {
      await api.post(`/appointments/${appointmentId}/cancel`);
      // Refresh list
      const params = { doctorId: filterDoctorId, date: filterDate };
      const response = await api.get('/appointments', { params });
      setAppointments(response.data);
      setShowConfirm(null);
    } catch (err) {
      setError('Failed to cancel appointment');
      console.error(err);
    } finally {
      setCancelingId(null);
    }
  };

  // Helper to get names
  const getDoctorName = (id) => doctors.find(d => d.id == id)?.name || 'Unknown';
  const getPatientName = (id) => patients.find(p => p.id == id)?.name || 'Unknown';

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Appointments</h1>

      {/* Filters */}
      <div className="bg-white rounded-lg border p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Doctor
            </label>
            <select
              value={filterDoctorId}
              onChange={(e) => setFilterDoctorId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Date
            </label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Loading / Error */}
      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Loading appointments...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Appointments List */}
      {!loading && !error && (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <p className="text-gray-600 italic">No appointments found.</p>
          ) : (
            appointments.map((appt) => (
              <div
                key={appt.id}
                className={`border rounded-lg p-4 ${
                  appt.status === 'CANCELLED'
                    ? 'bg-gray-50 border-gray-300'
                    : 'bg-white border-gray-300'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {getDoctorName(appt.doctor_id)} → {getPatientName(appt.patient_id)}
                    </h3>
                    <p className="text-gray-600 mt-1">
                      {new Date(appt.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                      {new Date(appt.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {appt.reason && (
                      <p className="text-gray-700 mt-1 italic">"{appt.reason}"</p>
                    )}
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        appt.status === 'BOOKED'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {appt.status}
                    </span>
                    {appt.status === 'BOOKED' && (
                      <button
                        onClick={() => setShowConfirm(appt.id)}
                        disabled={cancelingId === appt.id}
                        className="mt-2 px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
                      >
                        {cancelingId === appt.id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Confirmation Dialog */}
                {showConfirm === appt.id && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-gray-700 mb-2">Are you sure you want to cancel this appointment?</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCancel(appt.id)}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700"
                      >
                        Yes, Cancel
                      </button>
                      <button
                        onClick={() => setShowConfirm(null)}
                        className="px-3 py-1 bg-gray-200 text-gray-800 text-sm rounded-md hover:bg-gray-300"
                      >
                        No
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}