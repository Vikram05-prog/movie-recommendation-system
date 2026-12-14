'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, CirclePlay, Clapperboard, Compass, Film, Flame, Heart, Menu, Search, Sparkles, Star, X } from 'lucide-react';

type Movie = { id: number; title: string; year: number; genre: string; rating: string; art: string; tagline: string; synopsis: string; recap: string; posterPath?: string; cast?: string[]; director?: string; };
const movies: Movie[] = [];
const genres = ['All', 'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Drama', 'Fantasy', 'Horror', 'Romance', 'Science Fiction', 'Thriller'];
type Recommendation = { id: number; title: string; similarity: number };
const mapApiMovie = (item: any): Movie => ({
  id: Number(item.id), title: String(item.title || 'Untitled'),
  year: Number(item.year || 0),
  genre: Array.isArray(item.genres) && item.genres.length ? item.genres.join(', ') : 'Movie',
  rating: Number(item.rating || 0).toFixed(1), art: 'art-horizon',
  tagline: item.director ? 'Directed by ' + item.director : 'From the TMDB movie dataset.',
  synopsis: String(item.overview || 'No synopsis is available in the dataset.'),
  recap: String(item.overview || 'No synopsis is available in the dataset.'),
  posterPath: item.poster_path || '', cast: Array.isArray(item.cast) ? item.cast : [],
  director: item.director || '',
}); 
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');

export default function Home() {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [selected, setSelected] = useState<Movie | null>(null);
  const [watchlist, setWatchlist] = useState<number[]>([]);
  const [showWatchlist, setShowWatchlist] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [apiMovies, setApiMovies] = useState<Movie[]>([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [recommendLoading, setRecommendLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      if (!API_BASE) { setApiError('Backend URL is not configured. Add NEXT_PUBLIC_API_URL in Vercel.'); return; }
      const controller = new AbortController();
      setApiLoading(true);
      setApiError('');
      fetch(`${API_BASE}/movies/featured?limit=20`, { signal: controller.signal })
        .then(async response => {
          if (!response.ok) throw new Error(`Movie loading failed (${response.status}).`);
          return response.json();
        })
        .then(data => setApiMovies((data.results || []).map(mapApiMovie)))
        .catch(error => {
          if (error.name !== 'AbortError') { setApiError(error.message || 'Could not load movies from the backend.'); setApiMovies([]); }
        })
        .finally(() => setApiLoading(false));
      return () => controller.abort();
    }
    if (!API_BASE) {
      setApiError('Backend URL is not configured. Add NEXT_PUBLIC_API_URL in Vercel.');
      return;
    }
    const controller = new AbortController();
    setApiLoading(true);
    setApiError('');
    fetch(`${API_BASE}/movies/search?q=${encodeURIComponent(trimmed)}&limit=25`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`Movie search failed (${response.status}).`);
        return response.json();
      })
      .then(data => setApiMovies((data.results || []).map(mapApiMovie)))
      .catch(error => {
        if (error.name !== 'AbortError') {
          setApiError(error.message || 'Could not reach the movie backend.');
          setApiMovies([]);
        }
      })
      .finally(() => setApiLoading(false));
    return () => controller.abort();
  }, [query]);

  const filtered = useMemo(() => {
    const source = apiMovies;
    return source.filter(m => (genre === 'All' || m.genre.split(', ').includes(genre)) && (m.title.toLowerCase().includes(query.toLowerCase()) || m.genre.toLowerCase().includes(query.toLowerCase())) && (!showWatchlist || watchlist.includes(m.id)));
  }, [query, genre, showWatchlist, watchlist, apiMovies]);
  const toggleSave = (id: number) => setWatchlist(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  const openMovie = (movie: Movie) => {
    setSelected(movie);
    setRecapOpen(false);
    setNotice('');
    setRecommendations([]);
    setRecommendLoading(true);
    if (!API_BASE) {
      setNotice('Backend URL is not configured in Vercel.');
      setRecommendLoading(false);
      return;
    }
    fetch(`${API_BASE}/recommend?title=${encodeURIComponent(movie.title)}&limit=5`)
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || 'Could not load recommendations.');
        setRecommendations(data.recommendations || []);
      })
      .catch(error => setNotice(error.message || 'Could not load recommendations.'))
      .finally(() => setRecommendLoading(false));
  };
  const trailerSearch = (movie: Movie) => { window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent(movie.title + ' official trailer'), '_blank', 'noopener,noreferrer'); };
  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="CineVerse home"><span className="brand-mark"><Film size={24}/></span><span>Cine<span>Verse</span></span></a>
        <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'}>
          <a className={!showWatchlist ? 'nav-active' : ''} href="#discover" onClick={() => {setShowWatchlist(false);setMenuOpen(false);}}><Compass size={16}/> Discover</a>
          <a href="#genres" onClick={() => setMenuOpen(false)}><Clapperboard size={16}/> Genres</a>
          <button className={showWatchlist ? 'nav-active nav-button' : 'nav-button'} onClick={() => {setShowWatchlist(true);setMenuOpen(false);}}><Bookmark size={16}/> My Watchlist <span className="count">{watchlist.length}</span></button>
        </nav>
        <label className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search movies or genres..." aria-label="Search movies or genres"/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={14}/></button>}</label>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X/> : <Menu/>}</button>
      </header>

      <section className="hero" id="discover">
        <div className="hero-art" />
        <div className="hero-content"><div className="eyebrow"><Sparkles size={14}/> YOUR PERSONAL CINEMA</div><h1>Find your <span>next obsession.</span></h1><p>Big-screen feelings. Hidden gems. Your next favourite, waiting to be found.</p><a className="gold-button" href="#movies"> <CirclePlay size={17}/> Explore movies</a><div className="hero-foot"><span><span className="live-dot"/> Curated for curious minds</span><span className="hero-index">01 <i/> 04</span></div></div>
        <div className="hero-badge"><span className="badge-orbit"><Sparkles size={17}/></span><div><strong>Your taste, decoded.</strong><small>Discover something unexpected</small></div></div>
      </section>

      <section className="genre-strip" id="genres"><div className="section-kicker">EXPLORE YOUR MOOD</div><div className="genre-pills">{genres.map(g => <button key={g} className={genre === g ? 'genre-pill selected' : 'genre-pill'} onClick={() => {setGenre(g);setShowWatchlist(false);}}>{g}</button>)}</div></section>

      <section className="movie-section" id="movies">
        <div className="section-heading"><div><div className="section-kicker">{showWatchlist ? 'YOUR SAVED COLLECTION' : 'WHAT EVERYONE IS WATCHING'}</div><h2><Flame size={22} className="flame"/> {showWatchlist ? 'My Watchlist' : 'Trending across the universe'}</h2><p>{showWatchlist ? 'Your personal queue, all in one place.' : 'Fresh picks for your next movie night.'}</p></div><span className="results-count">{filtered.length} TITLES <ChevronRight size={15}/></span></div>
        {query.trim().length >= 2 && apiLoading && <p className="empty-state">Searching the real movie dataset…</p>}
        {query.trim().length >= 2 && apiError && <p className="empty-state">{apiError}</p>}
        {filtered.length ? <div className="movie-grid">{filtered.map((movie, i) => <article className="movie-card" key={movie.id} style={{animationDelay: (i * 55) + 'ms'}}><button className={'poster ' + movie.art} onClick={() => openMovie(movie)} aria-label={'View details for ' + movie.title}>{movie.posterPath && <img src={`https://image.tmdb.org/t/p/w500${movie.posterPath}`} alt={movie.title + ' poster'} className="real-poster" loading="lazy" />}<span className="poster-glow"/><span className="poster-top"><span className="poster-type">CV / 0{movie.id}</span><span className="poster-rating"><Star size={12} fill="currentColor"/> {movie.rating}</span></span><span className="poster-title">{movie.title}</span><span className="poster-year">{movie.year} <i/> {movie.genre}</span><span className="poster-view">View details <ChevronRight size={13}/></span></button><div className="card-meta"><button className="movie-title" onClick={() => openMovie(movie)}>{movie.title}</button><button className={watchlist.includes(movie.id) ? 'save-button saved' : 'save-button'} onClick={() => toggleSave(movie.id)} aria-label={watchlist.includes(movie.id) ? 'Remove from watchlist' : 'Add to watchlist'}>{watchlist.includes(movie.id) ? <Check size={16}/> : <Bookmark size={16}/>}</button></div><div className="card-subtitle">{movie.genre} <span>·</span> {movie.year}</div></article>)}</div> : <div className="empty-state"><Film size={30}/><h3>{showWatchlist ? 'Your watchlist is waiting.' : 'No movies found.'}</h3><p>{showWatchlist ? 'Save a film with the bookmark icon and it will show up here.' : 'Try another title or choose a different genre.'}</p><button className="text-button" onClick={() => {setQuery('');setGenre('All');setShowWatchlist(false);}}>Explore all movies <ChevronRight size={15}/></button></div>}
      </section>

      <section className="discovery-banner"><div className="discovery-icon"><Sparkles size={23}/></div><div><span className="section-kicker">THE NEXT GREAT WATCH IS OUT THERE</span><h2>Follow your curiosity.</h2><p>Explore a genre, save a discovery, and build a watchlist that feels like you.</p></div><button className="outline-button" onClick={() => {setGenre('All');setShowWatchlist(false);setQuery('');document.getElementById('movies')?.scrollIntoView({behavior:'smooth'});}}>Explore collection <ChevronRight size={16}/></button></section>

      <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-mark"><Film size={19}/></span><span>Cine<span>Verse</span></span></a><p>Discover films using the TMDB 5000 dataset and a content-based recommendation model.</p><span className="footer-note">MOVIE DATA: TMDB 5000 MOVIES + CREDITS DATASET</span></footer>
      <nav className="mobile-bottom"><a href="#discover"><Compass size={18}/>Discover</a><a href="#genres"><Clapperboard size={18}/>Genres</a><button onClick={() => {setShowWatchlist(true);document.getElementById('movies')?.scrollIntoView({behavior:'smooth'});}}><Bookmark size={18}/>Saved</button></nav>

      {selected && <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}><section className="movie-modal" role="dialog" aria-modal="true" aria-label={selected.title + ' details'} onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close details"><X size={20}/></button><div className={'modal-art ' + selected.art}>{selected.posterPath && <img src={`https://image.tmdb.org/t/p/w780${selected.posterPath}`} alt={selected.title + ' poster'} className="real-modal-poster" />}<span className="modal-art-label">TMDB DATASET</span><span className="modal-art-title">{selected.title}</span></div><div className="modal-content"><div className="section-kicker">MOVIE PROFILE / 0{selected.id}</div><h2>{selected.title}</h2><div className="modal-facts"><span><Star size={15} fill="currentColor"/> {selected.rating} <small>TMDB rating</small></span><span>{selected.year || 'Year unavailable'}</span><span>{selected.genre}</span></div><p className="modal-tagline">{selected.tagline}</p><p className="modal-synopsis">{selected.synopsis}</p><div className="recap-box"><div className="recap-heading"><Sparkles size={16}/> STORY OVERVIEW</div><p>{selected.synopsis}</p>{selected.director && <p><strong>Director:</strong> {selected.director}</p>}{selected.cast && selected.cast.length > 0 && <p><strong>Cast:</strong> {selected.cast.join(', ')}</p>}</div><div className="recap-box"><div className="recap-heading"><Sparkles size={16}/> RECOMMENDED FOR YOU <span>AI MODEL</span></div>{recommendLoading ? <p>Finding similar movies…</p> : recommendations.length ? <ul>{recommendations.map(item => <li key={item.id}>{item.title} <span>{Math.round(item.similarity * 100)}% match</span></li>)}</ul> : <p>{notice || 'No recommendations loaded yet. Try another movie title from the dataset.'}</p>}</div><div className="modal-actions"><button className="gold-button" onClick={() => trailerSearch(selected)}><CirclePlay size={17}/> Find trailer</button><button className="outline-button" onClick={() => toggleSave(selected.id)}>{watchlist.includes(selected.id) ? <Check size={16}/> : <Bookmark size={16}/>} {watchlist.includes(selected.id) ? 'Saved' : 'Add to watchlist'}</button></div><p className="provider-note">Trailer search opens YouTube in a new tab. Full-film playback and provider links are not connected in this demo.</p>{notice && <p>{notice}</p>}</div></section></div>}
    </main>
  );
}
