const express = require('express');
const healthRoutes = require('./routes/health.routes');
const appointmentRoutes = require('./routes/appointment.routes');
const availabilityRoutes = require('./routes/availability.routes');

const app = express();
app.use(express.json());

app.use('/api', healthRoutes);
app.use('/api', appointmentRoutes);
app.use('/api', availabilityRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

module.exports = app;