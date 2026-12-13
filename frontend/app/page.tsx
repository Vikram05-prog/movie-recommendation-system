'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, CirclePlay, Clapperboard, Compass, Film, Flame, Heart, Menu, Search, Sparkles, Star, X } from 'lucide-react';

type Movie = { id: number; title: string; year: number; genre: string; rating: string; art: string; tagline: string; synopsis: string; recap: string; };
const movies: Movie[] = [
  { id: 1, title: 'The Last Horizon', year: 2025, genre: 'Sci-Fi', rating: '8.8', art: 'art-horizon', tagline: 'Somewhere, the universe is waiting.', synopsis: 'A distant signal draws a small crew beyond the edge of mapped space, toward a world that should not exist.', recap: 'As the crew follows a mysterious transmission, trust is tested and old discoveries take on new meaning. Their journey becomes a choice between returning home and risking everything to learn who sent the signal.' },
  { id: 2, title: 'Nebula Code', year: 2024, genre: 'Thriller', rating: '8.5', art: 'art-nebula', tagline: 'Every system has a secret.', synopsis: 'A gifted cryptographer discovers a hidden message buried inside the world’s most secure network.', recap: 'A routine security investigation becomes a race to uncover a network of secrets. Each clue forces the lead to question whether the system is protecting humanity or quietly controlling it.' },
  { id: 3, title: 'Shadow Protocol', year: 2024, genre: 'Action', rating: '8.6', art: 'art-shadow', tagline: 'Trust no signal.', synopsis: 'An intelligence analyst is pulled into a covert operation where nothing is what it seems.', recap: 'After a mission goes off-script, an analyst follows a trail of false identities and conflicting orders. The final reveal reframes the operation and forces a decision about where loyalty belongs.' },
  { id: 4, title: 'Eternal Bloom', year: 2023, genre: 'Drama', rating: '8.3', art: 'art-bloom', tagline: 'Some things find a way to grow.', synopsis: 'In a quiet town, two strangers rebuild their lives around a forgotten garden.', recap: 'A neglected garden brings neighbours together and opens old wounds. Through seasons of setbacks and small victories, the community learns that healing rarely happens all at once.' },
  { id: 5, title: 'Quantum Drift', year: 2025, genre: 'Sci-Fi', rating: '8.7', art: 'art-quantum', tagline: 'One choice. Infinite outcomes.', synopsis: 'A physicist finds a way to glimpse alternate timelines—and sees a future that must be prevented.', recap: 'When experiments reveal branching possibilities, the physicist tries to prevent a looming disaster. Every intervention creates new consequences, making the meaning of the “right” future harder to define.' },
  { id: 6, title: 'Midnight Runway', year: 2025, genre: 'Action', rating: '8.1', art: 'art-runway', tagline: 'The clock never stops.', synopsis: 'A night-shift pilot accepts one last flight and discovers the cargo is not what the manifest claims.', recap: 'A suspicious cargo and a series of diversions turn a routine flight into a tense overnight pursuit. The pilot must decide whom to trust before landing becomes impossible.' },
  { id: 7, title: 'The Quiet Planet', year: 2022, genre: 'Drama', rating: '8.4', art: 'art-planet', tagline: 'Silence tells a story.', synopsis: 'A lone researcher arrives on a peaceful colony and begins to notice what everyone avoids saying.', recap: 'A researcher investigates the strange calm of a remote colony. Small inconsistencies reveal a painful shared history and make the researcher reconsider what it means to protect a community.' },
  { id: 8, title: 'Velvet Afterglow', year: 2024, genre: 'Romance', rating: '7.9', art: 'art-velvet', tagline: 'The best stories take a second chance.', synopsis: 'Two former friends cross paths in a city that has changed almost as much as they have.', recap: 'A chance reunion brings unresolved feelings and missed opportunities to the surface. As both characters confront the people they have become, they must choose whether their connection belongs in the past or the future.' },
];
const genres = ['All', 'Sci-Fi', 'Thriller', 'Action', 'Drama', 'Romance'];
type Recommendation = { id: number; title: string; similarity: number }; 
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\\/+$/, '');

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
      setApiMovies([]);
      setApiError('');
      setApiLoading(false);
      return;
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
      .then(data => {
        setApiMovies((data.results || []).map((item: { id: number; title: string }) => ({
          id: item.id, title: item.title, year: 0, genre: 'Movie', rating: '—',
          art: 'art-horizon', tagline: 'Discovered by CineVerse.',
          synopsis: 'A movie from the CineVerse recommendation dataset.',
          recap: 'Select this movie to see recommendations from the content-based model.'
        })));
      })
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
    const source = query.trim().length >= 2 ? apiMovies : movies;
    return source.filter(m => (query.trim().length >= 2 || genre === 'All' || m.genre === genre) && (m.title.toLowerCase().includes(query.toLowerCase()) || m.genre.toLowerCase().includes(query.toLowerCase())) && (!showWatchlist || watchlist.includes(m.id)));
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
        {filtered.length ? <div className="movie-grid">{filtered.map((movie, i) => <article className="movie-card" key={movie.id} style={{animationDelay: (i * 55) + 'ms'}}><button className={'poster ' + movie.art} onClick={() => openMovie(movie)} aria-label={'View details for ' + movie.title}><span className="poster-glow"/><span className="poster-top"><span className="poster-type">CV / 0{movie.id}</span><span className="poster-rating"><Star size={12} fill="currentColor"/> {movie.rating}</span></span><span className="poster-title">{movie.title}</span><span className="poster-year">{movie.year} <i/> {movie.genre}</span><span className="poster-view">View details <ChevronRight size={13}/></span></button><div className="card-meta"><button className="movie-title" onClick={() => openMovie(movie)}>{movie.title}</button><button className={watchlist.includes(movie.id) ? 'save-button saved' : 'save-button'} onClick={() => toggleSave(movie.id)} aria-label={watchlist.includes(movie.id) ? 'Remove from watchlist' : 'Add to watchlist'}>{watchlist.includes(movie.id) ? <Check size={16}/> : <Bookmark size={16}/>}</button></div><div className="card-subtitle">{movie.genre} <span>·</span> {movie.year}</div></article>)}</div> : <div className="empty-state"><Film size={30}/><h3>{showWatchlist ? 'Your watchlist is waiting.' : 'No movies found.'}</h3><p>{showWatchlist ? 'Save a film with the bookmark icon and it will show up here.' : 'Try another title or choose a different genre.'}</p><button className="text-button" onClick={() => {setQuery('');setGenre('All');setShowWatchlist(false);}}>Explore all movies <ChevronRight size={15}/></button></div>}
      </section>

      <section className="discovery-banner"><div className="discovery-icon"><Sparkles size={23}/></div><div><span className="section-kicker">THE NEXT GREAT WATCH IS OUT THERE</span><h2>Follow your curiosity.</h2><p>Explore a genre, save a discovery, and build a watchlist that feels like you.</p></div><button className="outline-button" onClick={() => {setGenre('All');setShowWatchlist(false);setQuery('');document.getElementById('movies')?.scrollIntoView({behavior:'smooth'});}}>Explore collection <ChevronRight size={16}/></button></section>

      <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-mark"><Film size={19}/></span><span>Cine<span>Verse</span></span></a><p>A discovery concept for people who love a good story.</p><span className="footer-note">DEMO CONTENT · NOT CONNECTED TO THE RECOMMENDATION MODEL YET</span></footer>
      <nav className="mobile-bottom"><a href="#discover"><Compass size={18}/>Discover</a><a href="#genres"><Clapperboard size={18}/>Genres</a><button onClick={() => {setShowWatchlist(true);document.getElementById('movies')?.scrollIntoView({behavior:'smooth'});}}><Bookmark size={18}/>Saved</button></nav>

      {selected && <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}><section className="movie-modal" role="dialog" aria-modal="true" aria-label={selected.title + ' details'} onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close details"><X size={20}/></button><div className={'modal-art ' + selected.art}><span className="modal-art-label">CINEVERSE ORIGINAL CONCEPT</span><span className="modal-art-title">{selected.title}</span></div><div className="modal-content"><div className="section-kicker">MOVIE PROFILE / 0{selected.id}</div><h2>{selected.title}</h2><div className="modal-facts"><span><Star size={15} fill="currentColor"/> {selected.rating} <small>demo rating</small></span><span>{selected.year}</span><span>{selected.genre}</span><span>Movie concept</span></div><p className="modal-tagline">{selected.tagline}</p><p className="modal-synopsis">{selected.synopsis}</p><div className="recap-box"><div className="recap-heading"><Sparkles size={16}/> STORY RECAP <span>DEMO TEXT</span></div>{recapOpen ? <p>{selected.recap}</p> : <p className="recap-teaser">Get the story setup and key plot beats before you decide what to watch.</p>}<button className="text-button" onClick={() => setRecapOpen(!recapOpen)}>{recapOpen ? 'Show less' : 'Read recap'} <ChevronDown size={15} className={recapOpen ? 'rotate' : ''}/></button></div><div className="recap-box"><div className="recap-heading"><Sparkles size={16}/> RECOMMENDED FOR YOU <span>AI MODEL</span></div>{recommendLoading ? <p>Finding similar movies…</p> : recommendations.length ? <ul>{recommendations.map(item => <li key={item.id}>{item.title} <span>{Math.round(item.similarity * 100)}% match</span></li>)}</ul> : <p>{notice || 'No recommendations loaded yet. Try another movie title from the dataset.'}</p>}</div><div className="modal-actions"><button className="gold-button" onClick={() => trailerSearch(selected)}><CirclePlay size={17}/> Find trailer</button><button className="outline-button" onClick={() => toggleSave(selected.id)}>{watchlist.includes(selected.id) ? <Check size={16}/> : <Bookmark size={16}/>} {watchlist.includes(selected.id) ? 'Saved' : 'Add to watchlist'}</button></div><p className="provider-note">Trailer search opens YouTube in a new tab. Full-film playback and provider links are not connected in this demo.</p>{notice && <p>{notice}</p>}</div></section></div>}
    </main>
  );
}
