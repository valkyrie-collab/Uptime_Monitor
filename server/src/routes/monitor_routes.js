const router = require('express').Router();
const mongoose = require('mongoose');
const monitor_controller = require('../controllers/monitor_controller');
const app_error = require('../utils/AppError');

router.param('id', (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : next(new app_error('Invalid monitor id', 400))
);

router.route('/').get(monitor_controller.list_monitors).post(monitor_controller.create_monitor);
router.route('/:id').get(monitor_controller.get_monitor).put(monitor_controller.update_monitor).delete(monitor_controller.delete_monitor);
router.patch('/:id/toggle', monitor_controller.toggle_monitor);
router.post('/:id/check', monitor_controller.run_check_now);
router.get('/:id/checks', monitor_controller.get_checks);
router.get('/:id/stats', monitor_controller.get_stats);

module.exports = router;