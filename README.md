# CineVerse — Movie Recommendation System 🎬

A content-based movie recommendation system built with Python, Pandas, NLTK, and Scikit-learn. It recommends movies similar to a selected title using movie overviews, genres, keywords, cast, and director information.

The project includes the original Google Colab notebook, a FastAPI backend, and a Next.js frontend.

## How it works

1. Load TMDB movie metadata and credits.
2. Combine the two datasets using the movie title.
3. Extract genres, keywords, top cast members, director, and overview.
4. Combine these features into text tags and apply stemming.
5. Convert tags into numerical vectors using `CountVectorizer`.
6. Calculate cosine similarity and return similar movies through the API.

## Tech stack

- **Python, Pandas, NumPy** — data processing
- **NLTK** — stemming
- **Scikit-learn** — text vectorization and cosine similarity
- **FastAPI** — recommendation API
- **Next.js** — web interface
- **Render** — backend hosting
- **Vercel** — frontend hosting

## Dataset

This project uses the **TMDB 5000 Movie Dataset** from Kaggle:

[TMDB 5000 Movie Dataset](https://www.kaggle.com/datasets/tmdb/tmdb-movie-metadata)

The backend requires these two files:

- `tmdb_5000_movies.csv`
- `tmdb_5000_credits.csv`

The repository contains the movie CSV and a ZIP archive in `backend/data/`. On backend startup, the code attempts to extract both required CSV files from a ZIP archive in that folder. The credits CSV does not need to be uploaded as a separate file if it is present inside the ZIP.

If you download the dataset yourself, keep the filenames exactly as listed above and place both CSV files in `backend/data/`.

Please follow the dataset provider's terms and attribution requirements. Dataset terms are separate from the license for this project's code.

## Run the backend locally

From the repository root:

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Then open [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) to explore the API endpoints.

The backend expects the dataset files in `backend/data/`, or a ZIP in that folder containing both required CSV files.

## Deployment configuration

For a Render Web Service connected to this repository:

- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`

The frontend is in `frontend/` and is intended to be deployed separately from the API.

## Original notebook

Open `movie_recommender_system.ipynb` in Google Colab or Jupyter to review the original model-building workflow. The notebook may require you to upload the two dataset CSV files or adjust the file paths before running it.

## Project structure

```text
movie-recommendation-system/
├── backend/
│   ├── data/
│   │   ├── README.md
│   │   ├── archive (9).zip
│   │   └── tmdb_5000_movies.csv
│   ├── main.py
│   ├── recommender.py
│   └── requirements.txt
├── frontend/
├── movie_recommender_system.ipynb
└── README.md
```

## Limitations

- Recommendations depend on the available movie metadata and selected features.
- This is a content-based system; it does not learn from user ratings or viewing history.
- The backend may need memory/performance optimization depending on the hosting environment.

## Code license

Refer to the repository's `LICENSE` file for the code license, if present. Dataset rights and terms are separate.

---

Made by **Vikram Ghoshal** | [GitHub profile](https://github.com/Vikram05-prog)
