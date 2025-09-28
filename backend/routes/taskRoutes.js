const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

router.post('/', taskController.create);
router.get('/:userId', taskController.getByUserId);
router.put('/:id/status', taskController.updateStatus);

module.exports = router;