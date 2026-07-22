const DatasetItem = require('../models/DatasetItem');

// GET /api/dataset?label=REAL&type=face_image&page=1&limit=50
async function listItems(req, res) {
  try {
    const { label, type, sourceVideo } = req.query;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);

    const filter = {};
    if (label) filter.label = label.toUpperCase();
    if (type) filter.type = type;
    if (sourceVideo) filter.sourceVideo = sourceVideo;

    const [items, total] = await Promise.all([
      DatasetItem.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      DatasetItem.countDocuments(filter),
    ]);

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/dataset/stats
async function getStats(req, res) {
  try {
    const stats = await DatasetItem.aggregate([
      { $group: { _id: { label: '$label', type: '$type' }, count: { $sum: 1 } } },
    ]);

    const total = await DatasetItem.countDocuments();

    res.json({ total, breakdown: stats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/dataset/:id
async function getItemById(req, res) {
  try {
    const item = await DatasetItem.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { listItems, getStats, getItemById };
