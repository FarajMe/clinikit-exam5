const db = require('../config/db');

exports.getDoctors = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM doctors ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    console.error('Failed to fetch doctors:', error);
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
};