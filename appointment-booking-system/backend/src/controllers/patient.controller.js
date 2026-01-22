const db = require('../config/db');

exports.getPatients = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM patients ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    console.error('Failed to fetch patients:', error);
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
};