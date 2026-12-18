const cron = require('node-cron');
const monitor = require('../models/monitor');
const { check_monitor } = require('../services/checker');

let running = false; // stops overlapping runs if one round is slow

function start_scheduler() {
  cron.schedule('* * * * *', async () => { // after running it stays in the background 
                                           // wakes up every minute
    if (running) return;
    running = true;
    try {
      const monitors = await monitor.find({ is_active: true });
      const now = Date.now();
      const due = monitors.filter((m) =>
        !m.last_checked_at || 
        now - m.last_checked_at.getTime() >= m.interval_min * 60000 - 5000//It's a small grace buffer so tiny clock/timer drift doesn't accidentally skip a check that's basically due 
      );

      await Promise.allSettled(due.map(check_monitor)); //checks if the returns are normal
    } catch (err) {
      console.error('Scheduler error:', err.message);
    } finally {
      running = false;
    }
  });
  console.log('Scheduler started');
}

module.exports = start_scheduler;