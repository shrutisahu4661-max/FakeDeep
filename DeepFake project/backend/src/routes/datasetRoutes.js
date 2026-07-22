const express = require('express');
const { listItems, getStats, getItemById } = require('../controllers/datasetController');

const router = express.Router();

router.get('/stats', getStats);
router.get('/:id', getItemById);
router.get('/', listItems);

module.exports = router;
