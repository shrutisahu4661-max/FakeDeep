const mongoose = require('mongoose');

/**
 * A single dataset item — either a raw video entry (from metadata.json)
 * or an extracted face-crop image (from the notebook's dataset/real|fake folders).
 */
const datasetItemSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    label: {
      type: String,
      enum: ['REAL', 'FAKE'],
      required: true,
    },
    type: {
      type: String,
      enum: ['video', 'face_image'],
      required: true,
    },
    // Relative path on disk (served statically, see index.js) or absolute path used at import time
    filePath: {
      type: String,
      required: true,
    },
    // For face_image items, the original video this frame was extracted from
    sourceVideo: {
      type: String,
      default: null,
    },
    split: {
      type: String,
      enum: ['train', 'val', 'test', null],
      default: null,
    },
    fileSizeBytes: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

datasetItemSchema.index({ label: 1, type: 1 });

module.exports = mongoose.model('DatasetItem', datasetItemSchema);
