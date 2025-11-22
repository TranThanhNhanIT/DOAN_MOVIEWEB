import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import "./TvDetail.css";

const API_URL = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/original";

const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization:
      "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4Y2NmNzNjYmM3ZGEwMTczMWE1Mzg3NTE0YThiYzhlNCIsIm5iZiI6MTc2MTg5MTczMC40MDcsInN1YiI6IjY5MDQ1NTkyYzhhOTQ0ZjI4MGY5MjFiMSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.t0Gx6viYnoNSuNT3DeGl37moPaYuOgFMc0HJlwnZzhI",
  },
};

const TvDetail = () => {
  const { id } = useParams();

  const [detail, setDetail] = useState(null);
  const [videoKey, setVideoKey] = useState(null);
  const [selectedSeason, setSelectedSeason] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [cast, setCast] = useState([]);
  const [recommended, setRecommended] = useState([]);

  // 📌 1 — TV SHOW INFO
  useEffect(() => {
    fetch(`${API_URL}/tv/${id}?language=en-US`, options)
      .then((r) => r.json())
      .then((json) => setDetail(json));
  }, [id]);

  // 📌 2 — TRAILER
  useEffect(() => {
    fetch(`${API_URL}/tv/${id}/videos?language=en-US`, options)
      .then((r) => r.json())
      .then((json) => {
        const t = json.results?.find(
          (v) => v.type === "Trailer" && v.site === "YouTube"
        );
        setVideoKey(t?.key || null);
      });
  }, [id]);

  // 📌 3 — CAST
  useEffect(() => {
    fetch(`${API_URL}/tv/${id}/credits`, options)
      .then((r) => r.json())
      .then((json) => setCast(json.cast || []));
  }, [id]);

  // 📌 4 — RECOMMENDATIONS
  useEffect(() => {
    fetch(`${API_URL}/tv/${id}/recommendations`, options)
      .then((r) => r.json())
      .then((json) => setRecommended(json.results || []));
  }, [id]);

  // 📌 5 — LOAD EPISODES
  const loadEpisodes = (seasonNumber) => {
    setSelectedSeason(seasonNumber);

    fetch(`${API_URL}/tv/${id}/season/${seasonNumber}`, options)
      .then((r) => r.json())
      .then((json) => {
        setEpisodes(json.episodes || []);
      });
  };

  if (!detail) return <div className="loading">Loading...</div>;

  return (
    <div className="tv-detail">
      <Navbar />

      {/* ===== BACKDROP ===== */}
      <div className="tv-backdrop">
        <img src={IMG + detail.backdrop_path} alt="" />
        <div className="tv-backdrop-overlay"></div>
      </div>

      {/* ===== INFO SECTION ===== */}
      <div className="tv-header">
        <img className="tv-poster" src={IMG + detail.poster_path} alt="" />

        <div className="tv-info">
          <h1>{detail.name}</h1>
          <p className="tagline">{detail.tagline}</p>
          <p className="overview">{detail.overview}</p>

          <div className="meta">
            <span>⭐ {detail.vote_average.toFixed(1)}</span>
            <span>• {detail.number_of_seasons} seasons</span>
            <span>• {detail.number_of_episodes} episodes</span>
            <span>
              • {detail.genres?.map((g) => g.name).join(", ")}
            </span>
          </div>

          {/* Trailer */}
          {videoKey && (
            <iframe
              className="trailer"
              src={`https://www.youtube.com/embed/${videoKey}`}
              allowFullScreen
            ></iframe>
          )}
        </div>
      </div>

      {/* ===== SEASONS ===== */}
      <h2 className="section-title">Seasons</h2>
      <div className="season-list">
        {detail.seasons?.map((s) => (
          <div
            className={`season-card ${
              selectedSeason === s.season_number ? "active" : ""
            }`}
            key={s.id}
            onClick={() => loadEpisodes(s.season_number)}
          >
            <img src={IMG + s.poster_path} alt="" />
            <p>{s.name}</p>
            <small>{s.episode_count} episodes</small>
          </div>
        ))}
      </div>

      {/* ===== EPISODES ===== */}
      {selectedSeason && (
        <>
          <h2 className="section-title">
            Episodes — Season {selectedSeason}
          </h2>

          <div className="episode-list">
            {episodes.map((ep) => (
              <div className="episode-card" key={ep.id}>
                <img
                  className="episode-img"
                  src={IMG + ep.still_path}
                  alt=""
                />

                <div className="episode-info">
                  <h3>
                    {ep.episode_number}. {ep.name}
                  </h3>
                  <p>{ep.overview || "No description available"}</p>
                  <small>{ep.runtime || ep.air_date}</small>

                  {/* PLAY EPISODE */}
                  <Link
                    to={`/player/tv/${id}/season/${selectedSeason}/episode/${ep.episode_number}`}
                  >
                    <button className="play-ep-btn">Play</button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ===== CAST ===== */}
      <h2 className="section-title">Cast</h2>
      <div className="cast-list">
        {cast.slice(0, 12).map((c) => (
          <div className="cast-card" key={c.id}>
            <img
              src={c.profile_path ? IMG + c.profile_path : "/noimg.png"}
              alt=""
            />
            <p>{c.name}</p>
            <small>{c.character}</small>
          </div>
        ))}
      </div>

      {/* ===== RECOMMENDED ===== */}
      <h2 className="section-title">Recommended</h2>
      <div className="recommend-list">
        {recommended.slice(0, 12).map((r) => (
          <Link key={r.id} to={`/tv/${r.id}`}>
            <div className="recommend-card">
              <img src={IMG + r.backdrop_path} alt="" />
              <p>{r.name}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default TvDetail;
