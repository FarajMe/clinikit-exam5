// frontend/src/pages/AvailabilityPage.jsx
import { useState, useEffect, useNavigate } from "react";
import { api } from "../services/api";

export default function AvailabilityPage() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Set default date to today (YYYY-MM-DD)
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setSelectedDate(today);
  }, []);

  // Fetch doctors on mount
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await api.get("/doctors");
        setDoctors(response.data);
        if (response.data.length > 0) {
          setSelectedDoctorId(response.data[0].id.toString());
        }
      } catch (err) {
        setError("Failed to load doctors");
        console.error(err);
      }
    };
    fetchDoctors();
  }, []);

  // Fetch availability when doctor or date changes
  useEffect(() => {
    if (!selectedDoctorId || !selectedDate) return;

    const fetchAvailability = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/availability", {
          params: { doctorId: selectedDoctorId, date: selectedDate },
        });
        setSlots(response.data);
      } catch (err) {
        setError("Failed to load availability");
        setSlots([]);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, [selectedDoctorId, selectedDate]);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        Book an Appointment
      </h1>

      {/* Doctor & Date Selection */}
      <div className="bg-white rounded-lg border p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Doctor
            </label>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name}{" "}
                  {doctor.specialty ? `(${doctor.specialty})` : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Loading / Error / Slots */}
      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Loading available slots...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-3">
            Available Time Slots
          </h2>
          {slots.length === 0 ? (
            <p className="text-gray-600 italic">
              No available slots on this day.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {slots.map((slot, index) => (
                <button
                  key={index}
                  onClick={() => {
                    navigate(
                      `/book?doctorId=${selectedDoctorId}&date=${selectedDate}&start=${slot.start}&end=${slot.end}`,
                    );
                  }}
                  className="px-4 py-3 bg-white border border-gray-300 rounded-md hover:bg-blue-50 hover:border-blue-300 text-gray-800 font-medium transition-colors w-full text-left"
                >
                  {slot.start} – {slot.end}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
