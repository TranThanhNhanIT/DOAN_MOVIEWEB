import React, { useEffect, useRef, useState } from "react";
import "./TitleCardsTV.css";   // ✔ CSS của TV
import { Link } from "react-router-dom";

const TitleCardsTv = ({ title, category, type }) => {
  const [apiData, setApiData] = useState([]);
  const cardsRef = useRef(null);

  const API_TOKEN =
    "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4Y2NmNzNjYmM3ZGEwMTczMWE1Mzg3NTE0YThiYzhlNCIsIm5iZiI6MTc2MTg5MTczMC40MDcsInN1YiI6IjY5MDQ1NTkyYzhhOTQ0ZjI4MGY5MjFiMSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.t0Gx6viYnoNSuNT3DeGl37moPaYuOgFMc0HJlwnZzhI";

  const options = {
    method: "GET",
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${API_TOKEN}`,
    },
  };

  const url = `https://api.themoviedb.org/3/tv/${category || "on_the_air"}?language=en-US&page=1`;

  useEffect(() => {
    fetch(url, options)
      .then((res) => res.json())
      .then((data) => setApiData(data.results || []));
  }, [url]);

  const handleWheel = (e) => {
    e.preventDefault();
    cardsRef.current.scrollLeft += e.deltaY;
  };

  return (
    <div className="title-cards">
      <h2>{title}</h2>
      <div className="card-list" ref={cardsRef} onWheel={handleWheel}>
        {apiData.map((item) => (
          <Link to={`/tv/${item.id}`} key={item.id}>
            <img
              className="card-img"
              src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
              alt=""
            />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default TitleCardsTv;
