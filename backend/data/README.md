# Dataset files

The backend needs these two files from the TMDB 5000 Movie Dataset:

- `tmdb_5000_movies.csv`
- `tmdb_5000_credits.csv`

Download source: [TMDB 5000 Movie Dataset on Kaggle](https://www.kaggle.com/datasets/tmdb/tmdb-movie-metadata).

The repository currently includes `tmdb_5000_movies.csv` and `archive (9).zip`. At startup, `backend/recommender.py` searches ZIP files in this folder and extracts the required CSVs if they are inside the archive. Therefore, the credits CSV does not have to be committed separately, as long as the ZIP contains it.

If the backend reports that the dataset is not ready, check that the ZIP contains both CSV files with the exact filenames above. You can also place both CSV files directly in this folder for local development.

Follow the dataset provider's terms and attribution requirements. The dataset is separate from the project's code license.
