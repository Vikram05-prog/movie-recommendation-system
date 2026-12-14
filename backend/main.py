from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from recommender import MovieRecommender

app = FastAPI(title="CineVerse Movie Recommendation API", version="1.0.0")

# Allow the Vercel-hosted frontend to call this API.
# Once the final frontend domain is confirmed, this can be restricted to that domain.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

recommender = MovieRecommender()


@app.get("/")
def home():
    return {
        "message": "CineVerse Movie Recommendation API",
        "status": "online",
        "docs": "/docs",
        "data_ready": recommender.ready,
    }


@app.get("/health")
def health():
    return {"status": "ok", "data_ready": recommender.ready}


@app.get("/movies/featured")
def featured_movies(limit: int = Query(20, ge=1, le=25)):
    if not recommender.ready:
        raise HTTPException(status_code=503, detail="Movie dataset is not ready.")
    return {"results": recommender.featured(limit=limit)}


@app.get("/movies/search")
def search_movies(q: str = Query(min_length=1, max_length=100), limit: int = Query(10, ge=1, le=25)):
    if not recommender.ready:
        raise HTTPException(
            status_code=503,
            detail="Movie data is not installed. Add tmdb_5000_movies.csv and tmdb_5000_credits.csv to backend/data/.",
        )
    return {"results": recommender.search(q, limit=limit)}


@app.get("/recommend")
def recommend_movie(title: str = Query(min_length=1, max_length=200), limit: int = Query(5, ge=1, le=20)):
    if not recommender.ready:
        raise HTTPException(
            status_code=503,
            detail="Movie data is not installed. Add tmdb_5000_movies.csv and tmdb_5000_credits.csv to backend/data/.",
        )

    results = recommender.recommend(title, limit=limit)
    if results is None:
        raise HTTPException(status_code=404, detail=f"Movie '{title}' was not found.")
    return {"query": title, "recommendations": results}
