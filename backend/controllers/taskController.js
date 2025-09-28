const Task = require('../models/taskModel');

const taskController = {
  async create(req, res) {
    try {
      const { user_id, title, description } = req.body;
      
      if (!title) {
        return res.status(400).json({ error: 'El título es requerido' });
      }

      const taskData = { user_id, title, description };
      const newTask = await Task.create(taskData);
      
      res.status(201).json({
        message: 'Tarea creada exitosamente',
        task: newTask
      });
    } catch (error) {
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  async getByUserId(req, res) {
    try {
      const { userId } = req.params;
      const tasks = await Task.findByUserId(userId);
      
      res.json({ tasks });
    } catch (error) {
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const validStatuses = ['pending', 'in_progress', 'done'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Estado inválido' });
      }

      const updatedTask = await Task.updateStatus(id, status);
      
      if (!updatedTask) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
      }

      res.json({
        message: 'Estado actualizado exitosamente',
        task: updatedTask
      });
    } catch (error) {
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
};

module.exports = taskController;