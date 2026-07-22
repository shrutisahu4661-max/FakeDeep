/**
 * Import the deepfake dataset into MongoDB.
 *
 * Expects a folder structure like the one your Colab notebook produces:
 *
 *   DATASET_PATH/
 *     dataset/
 *       real/   *.jpg   (extracted face crops labeled REAL)
 *       fake/   *.jpg   (extracted face crops labeled FAKE)
 *     videos/
 *       metadata.json   (optional — raw DFDC video-level labels)
 *       *.mp4
 *
 * Usage:
 *   DATASET_PATH=/path/to/deepfake_project node src/scripts/importDataset.js
 *
 * Or set DATASET_PATH in your .env file and run: npm run import
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const connectDB = require('../config/db');
const DatasetItem = require('../models/DatasetItem');

const DATASET_PATH = process.env.DATASET_PATH || path.join(__dirname, '../../../data');
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase()));
}

async function importFaceImages(label) {
  const folder = path.join(DATASET_PATH, 'dataset', label.toLowerCase());
  const files = listFiles(folder);

  if (files.length === 0) {
    console.log(`No ${label} images found in ${folder} (skipping)`);
    return 0;
  }

  const ops = files.map((filename) => {
    const filePath = path.join(folder, filename);
    const stats = fs.statSync(filePath);
    // Face crop filenames are saved as {video_basename}_{frame_index}.jpg by the notebook
    const sourceVideo = filename.replace(/_\d+\.(jpg|jpeg|png)$/i, '');

    return {
      updateOne: {
        filter: { filename },
        update: {
          $set: {
            filename,
            label,
            type: 'face_image',
            filePath,
            sourceVideo,
            fileSizeBytes: stats.size,
          },
        },
        upsert: true,
      },
    };
  });

  const result = await DatasetItem.bulkWrite(ops);
  return result.upsertedCount + result.modifiedCount;
}

async function importVideoMetadata() {
  const metadataPath = path.join(DATASET_PATH, 'videos', 'metadata.json');

  if (!fs.existsSync(metadataPath)) {
    console.log(`No metadata.json found at ${metadataPath} (skipping video-level import)`);
    return 0;
  }

  const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));
  const entries = Object.entries(metadata);

  const ops = entries.map(([videoName, info]) => {
    const filePath = path.join(DATASET_PATH, 'videos', videoName);
    let fileSizeBytes = null;
    if (fs.existsSync(filePath)) {
      fileSizeBytes = fs.statSync(filePath).size;
    }

    return {
      updateOne: {
        filter: { filename: videoName },
        update: {
          $set: {
            filename: videoName,
            label: info.label,
            type: 'video',
            filePath,
            fileSizeBytes,
          },
        },
        upsert: true,
      },
    };
  });

  if (ops.length === 0) return 0;

  const result = await DatasetItem.bulkWrite(ops);
  return result.upsertedCount + result.modifiedCount;
}

async function run() {
  console.log('Dataset path:', DATASET_PATH);
  await connectDB();

  const videoCount = await importVideoMetadata();
  const realCount = await importFaceImages('REAL');
  const fakeCount = await importFaceImages('FAKE');

  console.log('--- Import summary ---');
  console.log('Video entries imported/updated:', videoCount);
  console.log('REAL face images imported/updated:', realCount);
  console.log('FAKE face images imported/updated:', fakeCount);

  const total = await DatasetItem.countDocuments();
  console.log('Total documents in DB:', total);

  process.exit(0);
}

run().catch((err) => {
  console.error('Import failed:', err);
  process.exit(1);
});
