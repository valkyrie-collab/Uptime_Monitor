const monitor = require('../models/monitor');
const check_result = require('../models/check_result');
const { check_monitor } = require('../services/checker');
const async_handler = require('../utils/async_handler');
const app_error = require('../utils/AppError');

const findOr404 = async (id) => {
  const local_monitor = await monitor.findById(id);
  if (!local_monitor) throw new app_error('Monitor not found', 404);
  return local_monitor;
};

exports.create_monitor = async_handler(async (req, res) => {
  const { name, url, interval_min } = req.body;          // whitelist fields
  const local_monitor = await monitor.create({ name, url, interval_min });
  check_monitor(local_monitor).catch(console.error);               // first check in the background
  res.status(201).json(local_monitor);
});

exports.list_monitors = async_handler(async (req, res) => {
  res.json(await monitor.find().sort({ createdAt: -1 }));
});

exports.get_monitor = async_handler(async (req, res) => {
  res.json(await findOr404(req.params.id));
});

exports.update_monitor = async_handler(async (req, res) => {
  const local_monitor = await findOr404(req.params.id);
  const { name, url, interval_min } = req.body;
  if (name !== undefined) local_monitor.name = name;
  if (url !== undefined) local_monitor.url = url;
  if (interval_min !== undefined) local_monitor.interval_min = interval_min;
  await local_monitor.save();
  res.json(local_monitor);
});

exports.delete_monitor = async_handler(async (req, res) => {
  const local_monitor = await findOr404(req.params.id);
  await check_result.deleteMany({ monitor: local_monitor._id });
  await local_monitor.deleteOne();
  res.json({ message: 'Monitor deleted' });
});

exports.toggle_monitor = async_handler(async (req, res) => {
  const local_monitor = await findOr404(req.params.id);
  local_monitor.is_active = !local_monitor.is_active;
  await local_monitor.save();
  res.json(local_monitor);
});

exports.run_check_now = async_handler(async (req, res) => {
  const local_monitor = await findOr404(req.params.id);
  res.json(await check_monitor(local_monitor));
});

exports.get_checks = async_handler(async (req, res) => {
  const local_monitor = await findOr404(req.params.id);
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const checks = await check_result.find({ monitor: local_monitor._id })
  .sort({ checked_at: -1 }).limit(limit);

  res.json(checks);
});

exports.get_stats = async_handler(async (req, res) => {
  const local_monitor = await findOr404(req.params.id);
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [s] = await check_result.aggregate([
    { $match: { monitor: local_monitor._id, checked_at: { $gte: since } } },
    { $group: {
        _id: null,
        total: { $sum: 1 },
        up: { $sum: { $cond: [{ $eq: ['$status', 'up'] }, 1, 0] } },
        avg_resp_ms: { $avg: '$resp_time_ms' },
    } },
  ]);
  res.json({
    total_checks: s?.total ?? 0,
    uptime_per: s ? Number(((s.up / s.total) * 100).toFixed(2)) : null,
    avg_resp_ms: s ? Math.round(s.avg_resp_ms) : null,
  });
});