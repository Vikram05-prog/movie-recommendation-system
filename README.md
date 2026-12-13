# Movie Recommendation System 🎬

A **content-based movie recommendation system** built with Python. It recommends movies that are similar to a movie you like by comparing information such as genres, keywords, cast, director, and overview.

> **Project status:** The current version is a Jupyter/Google Colab notebook. An interactive web app can be added as a next step.

## How it works

1. **Load the data** — read the movie metadata and credits CSV files.
2. **Combine the datasets** — match movie information with its credits.
3. **Prepare the features** — extract useful information such as genres, keywords, cast, director, and overview.
4. **Build movie tags** — combine the selected information into a text representation for each movie.
5. **Process the text** — use stemming to help group related word forms.
6. **Vectorize the tags** — convert text into numerical features with `CountVectorizer`.
7. **Measure similarity** — use cosine similarity to compare movies.
8. **Recommend movies** — find and display movies most similar to the selected title.

## Tech stack

- **Python**
- **Pandas** — data loading and preprocessing
- **NumPy** — numerical operations
- **NLTK** — text stemming
- **Scikit-learn** — `CountVectorizer` and cosine similarity
- **Google Colab / Jupyter Notebook** — development environment

## Dataset

This project uses the **TMDB 5000 Movie Dataset**, which includes movie metadata and credits.

- Dataset page: [TMDB 5000 Movie Dataset on Kaggle](https://www.kaggle.com/datasets/tmdb/tmdb-movie-metadata)

Download the dataset and make sure both CSV files are available:
- `tmdb_5000_movies.csv`
- `tmdb_5000_credits.csv`

Please follow the dataset provider's terms and attribution requirements when using or redistributing the data. The dataset is not included in this repository.

## Run the notebook

### Option 1: Google Colab

1. Open `movie_recommender_system.ipynb` from this repository.
2. Open it in Google Colab.
3. Upload the two dataset CSV files when prompted by the notebook, or update the file paths to match your setup.
4. Run the cells **from top to bottom**.
5. Use the recommendation function with a movie title that exists in the processed dataset.

### Option 2: Run locally

1. Clone or download this repository.
   ```bash
   git clone https://github.com/Vikram05-prog/movie-recommendation-system.git
   cd movie-recommendation-system
   ```

2. Install the main Python dependencies:
   ```bash
   pip install pandas numpy scikit-learn nltk jupyter
   ```

3. Start Jupyter:
   ```bash
   jupyter notebook
   ```

4. Open `movie_recommender_system.ipynb`, ensure the two CSV files are available, adjust any Colab-specific upload or file-path cells, and run the notebook from top to bottom.

> **Note:** The notebook was developed in Google Colab, so some file-upload cells may need to be changed before running it locally.

## Project structure

```text
movie-recommendation-system/
├── movie_recommender_system.ipynb
└── README.md
```

## What I learned

- Cleaning and combining datasets with Pandas
- Extracting and preparing text features
- Applying stemming in a basic NLP workflow
- Converting text into numerical vectors
- Using cosine similarity for content-based recommendations
- Building an end-to-end machine learning project in a notebook

## Possible future improvements

- Build an interactive interface with Streamlit.
- Improve title matching and handle titles that are not found.
- Display movie posters and additional movie details.
- Add tests and a reproducible dependency file such as `requirements.txt`.
- Deploy the application so users can try it online.

## Limitations

- Recommendations depend on the metadata available in the dataset.
- This is a **content-based** recommender; it does not learn from users' ratings or viewing history.
- Results depend on the features and preprocessing choices used to represent each movie.

## License

The repository's code is licensed under the MIT License if the repository's `LICENSE` file specifies it. Dataset rights and terms are separate; refer to the dataset provider for those conditions.

---

Made by **Vikram Ghoshal** | [GitHub profile](https://github.com/Vikram05-prog)
