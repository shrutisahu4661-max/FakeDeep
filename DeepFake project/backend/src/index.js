require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const connectDB = require('./config/db');
const datasetRoutes = require('./routes/datasetRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const DATASET_PATH = process.env.DATASET_PATH || path.join(__dirname, '../../data');

app.use(cors());
app.use(express.json());

// Serve the actual images/videos referenced in the DB so the frontend can display them
app.use('/media', express.static(DATASET_PATH));

app.use('/api/dataset', datasetRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Deepfake dataset API running' });
});

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
