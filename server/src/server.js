require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const start_scheduler = require('./jobs/schedular');

(async () => {
  try {
    await connectDB();
    start_scheduler();
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`API running on http://localhost:${port}`));
  } catch (err) {
    console.error('Startup failed:', err.message);
    process.exit(1);
  }
})();