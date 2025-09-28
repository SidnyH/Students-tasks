const pool = require('../config/database');

const Task = {
  async create(taskData) {
    const { user_id, title, description } = taskData;
    const query = `
      INSERT INTO tasks (user_id, title, description) 
      VALUES ($1, $2, $3) RETURNING *
    `;
    const values = [user_id, title, description];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  async findByUserId(userId) {
    const query = `
      SELECT * FROM tasks 
      WHERE user_id = $1 
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  },

  async updateStatus(taskId, status) {
    const query = `
      UPDATE tasks 
      SET status = $1 
      WHERE id = $2 RETURNING *
    `;
    const values = [status, taskId];
    const result = await pool.query(query, values);
    return result.rows[0];
  }
};

module.exports = Task;