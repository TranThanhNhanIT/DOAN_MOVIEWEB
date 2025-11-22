import React, { useEffect, useRef, useState } from 'react';
import "./TitleCards.css";
import { Link } from 'react-router-dom';

const TitleCards = ({ title, category }) => {
  const [apiData, setApiData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const cardsRef = useRef(null);

  // Sử dụng category phù hợp với TMDB API
  const getCategoryEndpoint = (cat) => {
    const categoryMap = {
      'popular': 'popular',
      'top_rated': 'top_rated',
      'upcoming': 'upcoming',
      'now_playing': 'now_playing'
    };
    return categoryMap[cat] || 'popular';
  };

  const url = `https://api.themoviedb.org/3/movie/${getCategoryEndpoint(category)}?language=en-US&page=1`;
  
  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4Y2NmNzNjYmM3ZGEwMTczMWE1Mzg3NTE0YThiYzhlNCIsIm5iZiI6MTc2MTg5MTczMC40MDcsInN1YiI6IjY5MDQ1NTkyYzhhOTQ0ZjI4MGY5MjFiMSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.t0Gx6viYnoNSuNT3DeGl37moPaYuOgFMc0HJlwnZzhI'
    }
  };

  const handleWheel = (event) => {
    event.preventDefault();
    if (cardsRef.current)
      cardsRef.current.scrollLeft += event.deltaY;
  };

  // Hàm cuộn sang trái
  const scrollLeft = () => {
    if (cardsRef.current) {
      cardsRef.current.scrollLeft -= 300;
    }
  };

  // Hàm cuộn sang phải
  const scrollRight = () => {
    if (cardsRef.current) {
      cardsRef.current.scrollLeft += 300;
    }
  };

  // Hàm chuyển đổi rating thành sao (0-10 -> 0-5 sao)
  const renderStarRating = (rating) => {
    const maxStars = 5;
    const starRating = (rating / 2); // Chuyển từ thang 10 sang thang 5
    
    const stars = [];
    for (let i = 1; i <= maxStars; i++) {
      if (i <= Math.floor(starRating)) {
        // Sao đầy
        stars.push(<span key={i} className="star full">★</span>);
      } else if (i === Math.ceil(starRating) && starRating % 1 >= 0.5) {
        // Sao nửa
        stars.push(<span key={i} className="star half">★</span>);
      } else {
        // Sao rỗng
        stars.push(<span key={i} className="star empty">★</span>);
      }
    }
    
    return (
      <div className="rating-container">
        <div className="stars">{stars}</div>
        <span className="rating-text">({rating.toFixed(1)})</span>
      </div>
    );
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(url, options);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('API Data:', data);
        setApiData(data.results || []);
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    const ref = cardsRef.current;
    if (ref) ref.addEventListener('wheel', handleWheel);

    return () => {
      if (ref) ref.removeEventListener('wheel', handleWheel);
    };
  }, [category]);

  if (loading) {
    return <div className="title-cards">Loading...</div>;
  }

  if (error) {
    return <div className="title-cards">Error: {error}</div>;
  }

  return (
    <div className="title-cards">
      <h2>{title ? title : "CHỈ CÓ TRÊN NETFLIX"}</h2>
      
      <div className="cards-container">
        {/* Nút mũi tên trái */}
        <button className="nav-arrow left-arrow" onClick={scrollLeft}>
          ‹
        </button>

        <div className="card-list" ref={cardsRef}>
          {apiData.length > 0 ? (
            apiData.map((card, index) => {
              // Kiểm tra xem card có backdrop_path không
              if (!card.backdrop_path) return null;
              
              return (
                <div className="card" key={card.id}>
                  <Link to={`/movie/${card.id}`}>
                    <img
                      src={`https://image.tmdb.org/t/p/w500${card.backdrop_path}`}
                      alt={card.original_title || card.title}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300x169/333/fff?text=No+Image';
                      }}
                    />
                    <div className="card-info">
                      <p className="card-title">{card.original_title || card.title}</p>
                      {renderStarRating(card.vote_average)}
                      <div className="card-meta">
                        <span className="release-date">
                          {card.release_date ? new Date(card.release_date).getFullYear() : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })
          ) : (
            <div>No movies found</div>
          )}
        </div>

        {/* Nút mũi tên phải */}
        <button className="nav-arrow right-arrow" onClick={scrollRight}>
          ›
        </button>
      </div>
    </div>
  );
};

export default TitleCards;