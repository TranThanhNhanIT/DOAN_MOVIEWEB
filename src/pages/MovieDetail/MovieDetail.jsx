import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { auth } from '../../firebase'; // Import auth từ firebase
import { onAuthStateChanged } from 'firebase/auth'; // Import onAuthStateChanged
import './MovieDetail.css';

const MovieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [cast, setCast] = useState([]);
  const [user, setUser] = useState(null); // State để lưu thông tin user

  // Theo dõi trạng thái đăng nhập của user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Fetch movie details and cast
  useEffect(() => {
    const fetchMovieData = async () => {
      try {
        setLoading(true);
        
        // Fetch movie details
        const movieResponse = await fetch(
          `https://api.themoviedb.org/3/movie/${id}?language=en-US`,
          {
            method: 'GET',
            headers: {
              accept: 'application/json',
              Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4Y2NmNzNjYmM3ZGEwMTczMWE1Mzg3NTE0YThiYzhlNCIsIm5iZiI6MTc2MTg5MTczMC40MDcsInN1YiI6IjY5MDQ1NTkyYzhhOTQ0ZjI4MGY5MjFiMSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.t0Gx6viYnoNSuNT3DeGl37moPaYuOgFMc0HJlwnZzhI'
            }
          }
        );

        if (!movieResponse.ok) throw new Error('Failed to fetch movie details');
        const movieData = await movieResponse.json();
        setMovie(movieData);

        // Fetch cast
        const castResponse = await fetch(
          `https://api.themoviedb.org/3/movie/${id}/credits?language=en-US`,
          {
            method: 'GET',
            headers: {
              accept: 'application/json',
              Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4Y2NmNzNjYmM3ZGEwMTczMWE1Mzg3NTE0YThiYzhlNCIsIm5iZiI6MTc2MTg5MTczMC40MDcsInN1YiI6IjY5MDQ1NTkyYzhhOTQ0ZjI4MGY5MjFiMSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.t0Gx6viYnoNSuNT3DeGl37moPaYuOgFMc0HJlwnZzhI'
            }
          }
        );

        if (castResponse.ok) {
          const castData = await castResponse.json();
          setCast(castData.cast?.slice(0, 12) || []);
        }

        // Check if movie is in favorites (chỉ khi user đã đăng nhập)
        if (user) {
          const favorites = JSON.parse(localStorage.getItem('movie_favorites')) || [];
          setIsFavorite(favorites.some(fav => fav.id === movieData.id && fav.userId === user.uid));
        }
        
        // Load comments from localStorage
        const movieComments = JSON.parse(localStorage.getItem(`movie_comments_${id}`)) || [];
        setComments(movieComments);
        
      } catch (err) {
        setError(err.message);
        toast.error('Không thể tải thông tin phim');
      } finally {
        setLoading(false);
      }
    };

    fetchMovieData();
  }, [id, user]); // Thêm user vào dependency

  // Toggle favorite - YÊU CẦU ĐĂNG NHẬP
  const toggleFavorite = () => {
    // Kiểm tra đăng nhập
    if (!user) {
      toast.error('Vui lòng đăng nhập để thêm vào danh sách yêu thích');
      navigate('/login');
      return;
    }

    const favorites = JSON.parse(localStorage.getItem('movie_favorites')) || [];
    
    if (isFavorite) {
      // Remove from favorites - chỉ xóa của user hiện tại
      const updatedFavorites = favorites.filter(fav => 
        !(fav.id === movie.id && fav.userId === user.uid)
      );
      localStorage.setItem('movie_favorites', JSON.stringify(updatedFavorites));
      toast.success('Đã xóa khỏi danh sách yêu thích');
      setIsFavorite(false);
    } else {
      // Add to favorites - lưu kèm userId
      const movieData = {
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        backdrop_path: movie.backdrop_path,
        release_date: movie.release_date,
        vote_average: movie.vote_average,
        userId: user.uid, // Lưu userId để phân biệt
        userEmail: user.email // Lưu email để hiển thị
      };
      favorites.push(movieData);
      localStorage.setItem('movie_favorites', JSON.stringify(favorites));
      toast.success('Đã thêm vào danh sách yêu thích!');
      setIsFavorite(true);
    }
  };

  // Add comment - YÊU CẦU ĐĂNG NHẬP
  const addComment = () => {
    // Kiểm tra đăng nhập
    if (!user) {
      toast.error('Vui lòng đăng nhập để bình luận');
      navigate('/login');
      return;
    }

    if (newComment.trim() === '') {
      toast.error('Vui lòng nhập bình luận');
      return;
    }

    const comment = {
      id: Date.now(),
      text: newComment,
      timestamp: new Date().toLocaleString('vi-VN'),
      userId: user.uid, // Lưu userId
      userEmail: user.email, // Hiển thị email
      userName: user.displayName || user.email.split('@')[0] // Tên hiển thị
    };

    const updatedComments = [comment, ...comments];
    setComments(updatedComments);
    localStorage.setItem(`movie_comments_${id}`, JSON.stringify(updatedComments));
    setNewComment('');
    toast.success('Đã thêm bình luận!');
  };

  // Delete comment - CHỈ CHO PHÉP XÓA COMMENT CỦA CHÍNH MÌNH
  const deleteComment = (commentId, commentUserId) => {
    // Kiểm tra xem user có quyền xóa comment không
    if (!user) {
      toast.error('Vui lòng đăng nhập');
      return;
    }

    if (user.uid !== commentUserId) {
      toast.error('Bạn chỉ có thể xóa bình luận của chính mình');
      return;
    }

    if (window.confirm('Bạn có chắc chắn muốn xóa bình luận này?')) {
      const updatedComments = comments.filter(comment => comment.id !== commentId);
      setComments(updatedComments);
      localStorage.setItem(`movie_comments_${id}`, JSON.stringify(updatedComments));
      toast.success('Đã xóa bình luận');
    }
  };

  // Render star rating
  const renderStarRating = (rating) => {
    const maxStars = 5;
    const starRating = rating / 2;
    
    const stars = [];
    for (let i = 1; i <= maxStars; i++) {
      if (i <= Math.floor(starRating)) {
        stars.push(<span key={i} className="star full">★</span>);
      } else if (i === Math.ceil(starRating) && starRating % 1 >= 0.5) {
        stars.push(<span key={i} className="star half">★</span>);
      } else {
        stars.push(<span key={i} className="star empty">★</span>);
      }
    }
    
    return <div className="stars">{stars}</div>;
  };

  // Hàm chuyển đổi mã ngôn ngữ thành tên quốc gia
  const getCountryName = (languageCode) => {
    const countries = {
      'en': 'Mỹ',
      'vi': 'Việt Nam',
      'ko': 'Hàn Quốc',
      'ja': 'Nhật Bản',
      'zh': 'Trung Quốc',
      'th': 'Thái Lan',
      'fr': 'Pháp',
      'de': 'Đức',
      'es': 'Tây Ban Nha',
      'it': 'Ý',
      'ru': 'Nga',
      'hi': 'Ấn Độ'
    };
    return countries[languageCode] || languageCode?.toUpperCase();
  };

  // Hàm chuyển đổi trạng thái phim
  const getStatusText = (status) => {
    const statusMap = {
      'Released': 'Đã phát hành',
      'In Production': 'Đang sản xuất',
      'Post Production': 'Hậu kỳ',
      'Planned': 'Đã lên kế hoạch',
      'Cancelled': 'Đã hủy'
    };
    return statusMap[status] || status;
  };

  if (loading) {
    return (
      <div className="movie-detail-loading">
        <div className="loading-spinner">Đang tải thông tin phim...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="movie-detail-error">
        <h2>Lỗi khi tải phim</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/')} className="back-button">
          Quay lại trang chủ
        </button>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="movie-detail-error">
        <h2>Không tìm thấy phim</h2>
        <button onClick={() => navigate('/')} className="back-button">
          Quay lại trang chủ
        </button>
      </div>
    );
  }

  return (
    <div className="movie-detail">
      {/* Back Button */}
      <div className="back-nav">
        <button onClick={() => navigate(-1)} className="back-button">
          ← Quay lại
        </button>
        {/* Hiển thị thông tin user nếu đã đăng nhập */}
        {user && (
          <div className="user-info">
            Xin chào, <strong>{user.email}</strong>
          </div>
        )}
      </div>

      {/* Movie Hero Section */}
      <div 
        className="movie-hero"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8)), url(https://image.tmdb.org/t/p/w1280${movie.backdrop_path || movie.poster_path})`
        }}
      >
        <div className="hero-content">
          <div className="movie-poster">
            <img
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={movie.title}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/300x450/333/fff?text=No+Image';
              }}
            />
          </div>
          
          <div className="movie-info">
            <h1 className="movie-title">{movie.title}</h1>
            
            <div className="movie-meta">
              <span className="release-year">
                {new Date(movie.release_date).getFullYear()}
              </span>
              <span className="runtime">{movie.runtime} phút</span>
              <span className="rating">
                {renderStarRating(movie.vote_average)}
                <span className="rating-text">({movie.vote_average.toFixed(1)})</span>
              </span>
            </div>

            <div className="genres">
              {movie.genres?.map(genre => (
                <span key={genre.id} className="genre-tag">{genre.name}</span>
              ))}
            </div>

            <p className="movie-overview">{movie.overview}</p>

            <div className="action-buttons">
              <Link to={`/player/${movie.id}`} className="play-button">
                ▶ Xem Phim
              </Link>
              
              {/* Nút yêu thích - luôn hiển thị nhưng sẽ yêu cầu đăng nhập khi click */}
              <button 
                className={`favorite-button ${isFavorite ? 'active' : ''}`}
                onClick={toggleFavorite}
              >
                {isFavorite ? '❤️ Đã thích' : '🤍 Thêm vào yêu thích'}
              </button>

              {/* Nút đăng nhập nếu chưa đăng nhập */}
              {!user && (
                <Link to="/login" className="login-prompt-button">
                  🔐 Đăng nhập để tương tác
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Movie Details Section */}
      <div className="movie-details-section">
        <h2>Thông Tin Phim</h2>
        <div className="details-grid">
          <div className="detail-item">
            <h3>Ngày phát hành</h3>
            <p>{movie.release_date ? new Date(movie.release_date).toLocaleDateString('vi-VN') : 'Chưa có'}</p>
          </div>
          
          <div className="detail-item">
            <h3>Trạng thái</h3>
            <p>{getStatusText(movie.status)}</p>
          </div>
          
          <div className="detail-item">
            <h3>Lượt xem</h3>
            <p>{movie.popularity?.toFixed(0)} lượt</p>
          </div>

          <div className="detail-item">
            <h3>Quốc gia</h3>
            <p>{getCountryName(movie.original_language)}</p>
          </div>

          <div className="detail-item">
            <h3>Ngôn ngữ gốc</h3>
            <p>{movie.original_language?.toUpperCase()}</p>
          </div>

          <div className="detail-item">
            <h3>Đánh giá</h3>
            <p>{movie.vote_count} lượt đánh giá</p>
          </div>
        </div>
      </div>

      {/* Cast Section */}
      <div className="cast-section">
        <h2>Diễn Viên</h2>
        <div className="cast-grid">
          {cast.length > 0 ? (
            cast.map(person => (
              <div key={person.id} className="cast-card">
                <img
                  src={person.profile_path 
                    ? `https://image.tmdb.org/t/p/w200${person.profile_path}`
                    : 'https://via.placeholder.com/200x300/333/fff?text=No+Image'
                  }
                  alt={person.name}
                  className="cast-photo"
                />
                <div className="cast-info">
                  <h4 className="cast-name">{person.name}</h4>
                  <p className="cast-character">{person.character}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="no-cast">Chưa có thông tin diễn viên</div>
          )}
        </div>
      </div>

      {/* Comments Section */}
      <div className="comments-section">
        <h2>Bình Luận ({comments.length})</h2>
        
        {/* Add Comment Form - HIỂN THỊ KHÁC NHAU TÙY THEO ĐĂNG NHẬP */}
        {user ? (
          <div className="add-comment">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Chia sẻ cảm nhận của bạn về phim này..."
              rows="4"
            />
            <button onClick={addComment} className="submit-comment">
              Đăng Bình Luận
            </button>
          </div>
        ) : (
          <div className="login-prompt">
            <p>🔐 Vui lòng <Link to="/login">đăng nhập</Link> để bình luận</p>
          </div>
        )}

        {/* Comments List */}
        <div className="comments-list">
          {comments.length === 0 ? (
            <p className="no-comments">Chưa có bình luận nào. Hãy là người đầu tiên bình luận!</p>
          ) : (
            comments.map(comment => (
              <div key={comment.id} className="comment-item">
                <div className="comment-header">
                  <span className="comment-user">
                    {comment.userName || comment.userEmail}
                    {/* Hiển thị badge "Bạn" nếu là comment của user hiện tại */}
                    {user && user.uid === comment.userId && (
                      <span className="your-comment-badge"> (Bạn)</span>
                    )}
                  </span>
                  <div className="comment-actions">
                    <span className="comment-time">{comment.timestamp}</span>
                    {/* Nút xóa - chỉ hiển thị cho comment của chính user */}
                    {user && user.uid === comment.userId && (
                      <button 
                        className="delete-comment-btn"
                        onClick={() => deleteComment(comment.id, comment.userId)}
                        title="Xóa bình luận"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </div>
                <p className="comment-text">{comment.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieDetail;