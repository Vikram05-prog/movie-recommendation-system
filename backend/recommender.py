import ast
import shutil
import zipfile
from pathlib import Path

import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from nltk.stem.porter import PorterStemmer


DATA_DIR = Path(__file__).parent / "data"
MOVIES_FILE = DATA_DIR / "tmdb_5000_movies.csv"
CREDITS_FILE = DATA_DIR / "tmdb_5000_credits.csv"


def extract_dataset_if_needed():
    """Extract the two required CSVs from a ZIP stored in backend/data."""
    if MOVIES_FILE.exists() and CREDITS_FILE.exists():
        return

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    required = {
        "tmdb_5000_movies.csv": MOVIES_FILE,
        "tmdb_5000_credits.csv": CREDITS_FILE,
    }

    for archive_path in DATA_DIR.glob("*.zip"):
        try:
            with zipfile.ZipFile(archive_path) as archive:
                members = {Path(name).name.lower(): name for name in archive.namelist() if not name.endswith("/")}
                for filename, destination in required.items():
                    if destination.exists():
                        continue
                    member_name = members.get(filename.lower())
                    if member_name:
                        with archive.open(member_name) as source, destination.open("wb") as target:
                            shutil.copyfileobj(source, target)
        except (zipfile.BadZipFile, OSError) as exc:
            print(f"Could not read dataset archive {archive_path.name}: {exc}")

        if MOVIES_FILE.exists() and CREDITS_FILE.exists():
            return


def parse_names(value):
    """Convert TMDB JSON-like genre/keyword/cast fields into a list of names."""
    if not isinstance(value, str):
        return []
    try:
        parsed = ast.literal_eval(value)
    except (ValueError, SyntaxError):
        return []
    if not isinstance(parsed, list):
        return []
    return [item["name"] for item in parsed if isinstance(item, dict) and "name" in item]


def parse_cast(value, limit=3):
    return parse_names(value)[:limit]


def parse_director(value):
    if not isinstance(value, str):
        return []
    try:
        parsed = ast.literal_eval(value)
    except (ValueError, SyntaxError):
        return []
    if not isinstance(parsed, list):
        return []
    for item in parsed:
        if isinstance(item, dict) and item.get("job") == "Director":
            return [item.get("name", "")]
    return []


def normalize_words(items):
    return [str(item).replace(" ", "") for item in items if item]


class MovieRecommender:
    def __init__(self):
        self.ready = False
        self.movies = pd.DataFrame()
        self.vectorizer = None
        self.similarity = None
        self.stemmer = PorterStemmer()

        extract_dataset_if_needed()
        if MOVIES_FILE.exists() and CREDITS_FILE.exists():
            self._load_data()
        else:
            print(
                "Movie dataset not ready. Put a ZIP containing "
                "tmdb_5000_movies.csv and tmdb_5000_credits.csv in backend/data."
            )

    def _load_data(self):
        movies = pd.read_csv(MOVIES_FILE)
        credits = pd.read_csv(CREDITS_FILE)

        # The TMDB files both contain a title column; merge as in the original notebook.
        movies = movies.merge(credits, on="title", suffixes=("", "_credits"))
        required = ["genres", "id", "keywords", "title", "overview", "cast", "crew", "release_date", "vote_average", "poster_path", "popularity"]
        missing = [column for column in required if column not in movies.columns]
        if missing:
            raise ValueError(f"Required TMDB columns are missing: {missing}")

        rows = []
        for _, row in movies[required].iterrows():
            genres = normalize_words(parse_names(row["genres"]))
            keywords = normalize_words(parse_names(row["keywords"]))
            cast = normalize_words(parse_cast(row["cast"]))
            crew = normalize_words(parse_director(row["crew"]))
            overview = row["overview"] if isinstance(row["overview"], str) else ""
            words = overview.split() + genres + keywords + cast + crew
            tags = " ".join(words).lower()
            tags = " ".join(self.stemmer.stem(word) for word in tags.split())
            rows.append({
                "id": row["id"], "title": row["title"], "tags": tags,
                "overview": overview, "genres": parse_names(row["genres"]),
                "cast": parse_cast(row["cast"], limit=5),
                "director": (parse_director(row["crew"]) or [""])[0],
                "release_date": str(row.get("release_date", "") or ""),
                "rating": float(row.get("vote_average", 0) or 0),
                "poster_path": str(row.get("poster_path", "") or ""),
                "popularity": float(row.get("popularity", 0) or 0),
            })

        self.movies = pd.DataFrame(rows).dropna(subset=["title"]).drop_duplicates(subset=["title"]).reset_index(drop=True)
        self.vectorizer = CountVectorizer(max_features=5000, stop_words="english")
        vectors = self.vectorizer.fit_transform(self.movies["tags"])
        self.similarity = cosine_similarity(vectors)
        self.ready = not self.movies.empty

    def _public_movie(self, row):
        release_date = str(row.get("release_date", "") or "")
        return {
            "id": int(row["id"]), "title": str(row["title"]),
            "overview": str(row.get("overview", "") or ""),
            "genres": row.get("genres", []) if isinstance(row.get("genres", []), list) else [],
            "cast": row.get("cast", []) if isinstance(row.get("cast", []), list) else [],
            "director": str(row.get("director", "") or ""),
            "year": int(release_date[:4]) if len(release_date) >= 4 and release_date[:4].isdigit() else None,
            "rating": round(float(row.get("rating", 0) or 0), 1),
            "poster_path": str(row.get("poster_path", "") or ""),
        }

    def featured(self, limit=20):
        if self.movies.empty:
            return []
        ranked = self.movies.sort_values(["popularity", "rating"], ascending=False)
        return [self._public_movie(row) for _, row in ranked.head(limit).iterrows()]

    def search(self, query, limit=10):
        query_lower = query.strip().lower()
        if not query_lower:
            return []
        matches = self.movies[self.movies["title"].str.lower().str.contains(query_lower, regex=False, na=False)]
        return [self._public_movie(row) for _, row in matches.head(limit).iterrows()]

    def recommend(self, title, limit=5):
        exact_matches = self.movies.index[self.movies["title"].str.casefold() == title.strip().casefold()].tolist()
        if not exact_matches:
            # If exact capitalization/title differs, try a safe partial match only when unique.
            partial = self.movies.index[
                self.movies["title"].str.casefold().str.contains(title.strip().casefold(), regex=False, na=False)
            ].tolist()
            if len(partial) != 1:
                return None
            movie_index = partial[0]
        else:
            movie_index = exact_matches[0]

        distances = self.similarity[movie_index]
        ranked = sorted(enumerate(distances), key=lambda pair: pair[1], reverse=True)
        results = []
        for index, score in ranked:
            if index == movie_index:
                continue
            movie = self.movies.iloc[index]
            results.append({
                "id": int(movie["id"]),
                "title": str(movie["title"]),
                "similarity": round(float(score), 4),
            })
            if len(results) >= limit:
                break
        return results
