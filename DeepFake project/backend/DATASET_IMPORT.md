# Importing the deepfake dataset

This backend expects the dataset in the same layout your Colab notebook produces:

```
DATASET_PATH/
  dataset/
    real/   *.jpg   (face crops labeled REAL)
    fake/   *.jpg   (face crops labeled FAKE)
  videos/
    metadata.json   (optional, raw DFDC video-level labels)
    *.mp4
```

## Steps

1. Get the dataset onto the machine running this backend (download it from Kaggle
   as in the notebook, or copy the `deepfake_project` folder down from Google Drive).
2. Copy `.env.example` to `.env` and set:
   - `MONGO_URI` — your MongoDB connection string (local or Atlas)
   - `DATASET_PATH` — absolute path to the folder above
3. Install dependencies:
   ```
   cd backend
   npm install
   ```
4. Make sure MongoDB is running (locally: `mongod`, or use a free Atlas cluster).
5. Run the import:
   ```
   npm run import
   ```
   This scans `dataset/real`, `dataset/fake`, and `videos/metadata.json`, and
   upserts everything into the `datasetitems` collection (safe to re-run).
6. Start the API:
   ```
   npm start
   ```

## API endpoints

- `GET /api/dataset` — paginated list. Query params: `label` (REAL/FAKE), `type`
  (video/face_image), `sourceVideo`, `page`, `limit`
- `GET /api/dataset/stats` — counts grouped by label/type
- `GET /api/dataset/:id` — single item
- `GET /media/...` — serves the actual image/video files (mounted from `DATASET_PATH`)

Example:
```
curl "http://localhost:5000/api/dataset?label=FAKE&type=face_image&limit=10"
curl "http://localhost:5000/api/dataset/stats"
```
