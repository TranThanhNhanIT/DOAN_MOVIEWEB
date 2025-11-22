import React, { useEffect, useState } from "react";
import "./Player.css";
import back_arrow_icon from "../../assets/back_arrow_icon.png";
import { useParams, useNavigate } from "react-router-dom";

const API_URL = "https://api.themoviedb.org/3";

const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization:
      "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4Y2NmNzNjYmM3ZGEwMTczMWE1Mzg3NTE0YThiYzhlNCIsIm5iZiI6MTc2MTg5MTczMC40MDcsInN1YiI6IjY5MDQ1NTkyYzhhOTQ0ZjI4MGY5MjFiMSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.t0Gx6viYnoNSuNT3DeGl37moPaYuOgFMc0HJlwnZzhI"
  }
};

const Player = () => {
  const navigate = useNavigate();
  const params = useParams();
  const { id, s, e } = params;

  const [videoKey, setVideoKey] = useState(null);
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const isTV = params.s && params.e;


  useEffect(() => {
    (async () => {
      try {
        setLoading(true);

        if (isTV) {
          const res = await fetch(
            `${API_URL}/tv/${id}/season/${s}/episode/${e}/videos`,
            options
          );
          const json = await res.json();

          const trailer =
            json.results?.find(v => v.type === "Trailer" && v.site === "YouTube")
            || json.results?.[0];

          setVideoKey(trailer?.key || null);

          const infoRes = await fetch(
            `${API_URL}/tv/${id}/season/${s}/episode/${e}`,
            options
          );
          setInfo(await infoRes.json());
        } else {
          const res = await fetch(`${API_URL}/movie/${id}/videos`, options);
          const json = await res.json();

          const trailer =
            json.results?.find(v => v.type === "Trailer" && v.site === "YouTube")
            || json.results?.[0];

          setVideoKey(trailer?.key || null);

          const infoRes = await fetch(`${API_URL}/movie/${id}`, options);
          setInfo(await infoRes.json());
        }
      } catch (e) {
        console.error("Player Error:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, s, e]);


  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="player">
      <img
        src={back_arrow_icon}
        alt="Back"
        className="back-arrow"
        onClick={() => navigate(-1)}
      />

      {videoKey ? (
        <iframe
          width="90%"
          height="90%"
          src={`https://www.youtube.com/embed/${videoKey}?autoplay=1`}
          title="Trailer Player"
          frameBorder="0"
          allowFullScreen
        />
      ) : (
        <div className="no-video">Không có trailer cho nội dung này</div>
      )}

      {info && (
        <div className="player-info">
          <h2>{info.name || info.title}</h2>
          <p>{info.overview}</p>
        </div>
      )}
    </div>
  );
};

export default Player;
