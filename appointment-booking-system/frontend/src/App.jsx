// frontend/src/App.jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AvailabilityPage from './pages/AvailabilityPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import AppointmentsListPage from './pages/AppointmentsListPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AvailabilityPage />} />
        <Route path="/book" element={<BookAppointmentPage />} />
        <Route path="/appointments" element={<AppointmentsListPage />} />
      </Routes>
    </Router>
  );
}

export default App;