const express = require('express');
const cors = require('cors');
const error_handler = require('./middleware/error_handler');

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' })); //so that cors origin error do not appear
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));//to check if the server is live
app.use('/api/monitors', require('./routes/monitor_routes')); //gateway api to connect all the apis in the monitor_routes
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));//if the api do not exist
app.use(error_handler); //dedicated error handler for express

module.exports = app; //read or parse incomming json data into req.body