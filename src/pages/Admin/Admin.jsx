import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { auth } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import './Admin.css';

const Admin = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('movies');
  const [movies, setMovies] = useState([]);
  const [newMovie, setNewMovie] = useState({
    title: '',
    overview: '',
    release_date: '',
    poster_path: '',
    backdrop_path: '',
    vote_average: '',
    genre: '',
    runtime: ''
  });

  // Danh sách admin emails (giống trong firebase.js)
  const ADMIN_EMAILS = ['admin@movieweb.com', 'your-email@gmail.com'];

  // Kiểm tra đăng nhập và quyền admin
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        const adminStatus = ADMIN_EMAILS.includes(currentUser.email);
        setIsAdmin(adminStatus);
        
        if (!adminStatus) {
          toast.error('Bạn không có quyền truy cập trang admin');
          navigate('/');
        }
      } else {
        toast.error('Vui lòng đăng nhập để truy cập trang admin');
        navigate('/login');
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  // Load movies khi admin đã xác thực
  useEffect(() => {
    if (isAdmin) {
      loadMovies();
    }
  }, [isAdmin]);

  // Load movies từ localStorage
  const loadMovies = () => {
    try {
      const savedMovies = JSON.parse(localStorage.getItem('admin_movies')) || [];
      setMovies(savedMovies);
    } catch (error) {
      console.error('Lỗi khi load movies:', error);
      toast.error('Lỗi khi tải danh sách phim');
    }
  };

  // Thêm phim mới
  const handleAddMovie = (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Vui lòng đăng nhập');
      return;
    }

    // Validate dữ liệu
    if (!newMovie.title.trim()) {
      toast.error('Vui lòng nhập tên phim');
      return;
    }

    const movie = {
      id: Date.now(),
      title: newMovie.title,
      overview: newMovie.overview || 'Chưa có mô tả',
      release_date: newMovie.release_date || new Date().toISOString().split('T')[0],
      poster_path: newMovie.poster_path || 'https://via.placeholder.com/300x450/333/fff?text=No+Poster',
      backdrop_path: newMovie.backdrop_path || 'https://via.placeholder.com/800x450/333/fff?text=No+Backdrop',
      vote_average: parseFloat(newMovie.vote_average) || 0,
      vote_count: 0,
      popularity: Math.random() * 100,
      genre_ids: newMovie.genre ? [newMovie.genre] : [],
      runtime: parseInt(newMovie.runtime) || 120,
      status: 'Released',
      original_language: 'en',
      // Thông tin admin
      addedBy: user.email,
      addedAt: new Date().toISOString(),
      isAdminMovie: true
    };

    try {
      const updatedMovies = [...movies, movie];
      setMovies(updatedMovies);
      localStorage.setItem('admin_movies', JSON.stringify(updatedMovies));
      
      // Reset form
      setNewMovie({
        title: '',
        overview: '',
        release_date: '',
        poster_path: '',
        backdrop_path: '',
        vote_average: '',
        genre: '',
        runtime: ''
      });
      
      toast.success('Đã thêm phim mới thành công! 🎬');
    } catch (error) {
      toast.error('Lỗi khi thêm phim');
    }
  };

  // Xóa phim
  const handleDeleteMovie = (movieId) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa phim này?')) {
      try {
        const updatedMovies = movies.filter(movie => movie.id !== movieId);
        setMovies(updatedMovies);
        localStorage.setItem('admin_movies', JSON.stringify(updatedMovies));
        toast.success('Đã xóa phim thành công! 🗑️');
      } catch (error) {
        toast.error('Lỗi khi xóa phim');
      }
    }
  };

  // Chỉnh sửa phim
  const handleEditMovie = (movie) => {
    const newTitle = prompt('Nhập tên mới cho phim:', movie.title);
    if (newTitle && newTitle.trim()) {
      try {
        const updatedMovies = movies.map(m => 
          m.id === movie.id ? { ...m, title: newTitle.trim() } : m
        );
        setMovies(updatedMovies);
        localStorage.setItem('admin_movies', JSON.stringify(updatedMovies));
        toast.success('Đã cập nhật tên phim! ✏️');
      } catch (error) {
        toast.error('Lỗi khi chỉnh sửa phim');
      }
    }
  };

  // Thống kê
  const getStats = () => {
    const totalMovies = movies.length;
    const totalFavorites = JSON.parse(localStorage.getItem('movie_favorites') || '[]').length;
    
    let totalComments = 0;
    for (let key in localStorage) {
      if (key.startsWith('movie_comments_')) {
        const comments = JSON.parse(localStorage.getItem(key) || '[]');
        totalComments += comments.length;
      }
    }

    const favorites = JSON.parse(localStorage.getItem('movie_favorites') || '[]');
    const uniqueUsers = new Set(favorites.map(fav => fav.userId)).size;

    return {
      totalMovies,
      totalFavorites,
      totalComments,
      uniqueUsers
    };
  };

  const stats = getStats();

  // Hiển thị loading
  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner">Đang kiểm tra quyền truy cập...</div>
      </div>
    );
  }

  // Hiển thị access denied nếu không phải admin
  if (!isAdmin) {
    return (
      <div className="admin-denied">
        <h2>⛔ Truy Cập Bị Từ Chối</h2>
        <p>Bạn không có quyền truy cập trang quản trị.</p>
        <button onClick={() => navigate('/')} className="back-button">
          Quay lại trang chủ
        </button>
      </div>
    );
  }

  return (
    <div className='admin'>
      <div className="admin-header">
        <h1>🎬 Trang Quản Trị MovieWeb</h1>
        <div className="admin-user-info">
          <p>Xin chào, <strong>{user?.email}</strong></p>
          <span className="admin-badge">QUẢN TRỊ VIÊN</span>
        </div>
      </div>

      <div className="admin-container">
        {/* Navigation Tabs - Style giống form switch trong Login */}
        <div className="admin-tabs">
          <button 
            className={`tab-button ${activeTab === 'movies' ? 'active' : ''}`}
            onClick={() => setActiveTab('movies')}
          >
            🎥 Quản Lý Phim
          </button>
          <button 
            className={`tab-button ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            📊 Thống Kê
          </button>
        </div>

        {/* Content */}
        <div className="admin-content">
          {/* Tab Quản Lý Phim */}
          {activeTab === 'movies' && (
            <div className="movies-management">
              {/* Form Thêm Phim - Style giống Login form */}
              <div className="admin-form">
                <h2>➕ Thêm Phim Mới</h2>
                <form onSubmit={handleAddMovie}>
                  <input 
                    value={newMovie.title}
                    onChange={(e) => setNewMovie({...newMovie, title: e.target.value})}
                    type="text"
                    placeholder="Tên phim *"
                    required
                  />

                  <textarea
                    value={newMovie.overview}
                    onChange={(e) => setNewMovie({...newMovie, overview: e.target.value})}
                    placeholder="Mô tả phim"
                    rows="3"
                  />

                  <div className="form-row">
                    <input
                      type="date"
                      placeholder="Ngày phát hành"
                      value={newMovie.release_date}
                      onChange={(e) => setNewMovie({...newMovie, release_date: e.target.value})}
                    />
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      placeholder="Đánh giá (0-10)"
                      value={newMovie.vote_average}
                      onChange={(e) => setNewMovie({...newMovie, vote_average: e.target.value})}
                    />
                  </div>

                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="Thể loại"
                      value={newMovie.genre}
                      onChange={(e) => setNewMovie({...newMovie, genre: e.target.value})}
                    />
                    <input
                      type="number"
                      placeholder="Thời lượng (phút)"
                      value={newMovie.runtime}
                      onChange={(e) => setNewMovie({...newMovie, runtime: e.target.value})}
                    />
                  </div>

                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="URL poster phim"
                      value={newMovie.poster_path}
                      onChange={(e) => setNewMovie({...newMovie, poster_path: e.target.value})}
                    />
                    <input
                      type="text"
                      placeholder="URL backdrop phim"
                      value={newMovie.backdrop_path}
                      onChange={(e) => setNewMovie({...newMovie, backdrop_path: e.target.value})}
                    />
                  </div>

                  <button type="submit" className="submit-btn">
                    🎬 Thêm Phim
                  </button>
                </form>
              </div>

              {/* Danh Sách Phim - Style giống MovieDetail */}
              <div className="movies-list">
                <h2>📋 Danh Sách Phim ({movies.length} phim)</h2>
                
                {movies.length === 0 ? (
                  <div className="no-movies">
                    <p>Chưa có phim nào. Hãy thêm phim đầu tiên!</p>
                  </div>
                ) : (
                  <div className="movies-grid">
                    {movies.map(movie => (
                      <div key={movie.id} className="movie-card-admin">
                        <div className="movie-image">
                          <img 
                            src={movie.poster_path} 
                            alt={movie.title}
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/300x450/333/fff?text=No+Image';
                            }}
                          />
                          <div className="movie-overlay">
                            <span className="admin-label">ADMIN</span>
                          </div>
                        </div>
                        <div className="movie-info">
                          <h4>{movie.title}</h4>
                          <p className="movie-meta">
                            <span>⭐ {movie.vote_average}</span>
                            <span>⏱️ {movie.runtime}phút</span>
                          </p>
                          <p className="movie-added">Thêm bởi: {movie.addedBy}</p>
                          
                          <div className="movie-actions">
                            <button 
                              className="view-btn"
                              onClick={() => navigate(`/movie/${movie.id}`)}
                            >
                              👁️ Xem
                            </button>
                            <button 
                              className="edit-btn"
                              onClick={() => handleEditMovie(movie)}
                            >
                              ✏️ Sửa
                            </button>
                            <button 
                              className="delete-btn"
                              onClick={() => handleDeleteMovie(movie.id)}
                            >
                              🗑️ Xóa
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Thống Kê */}
          {activeTab === 'stats' && (
            <div className="stats-section">
              <h2>📊 Thống Kê Hệ Thống</h2>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>🎬 Tổng Số Phim</h3>
                  <p className="stat-number">{stats.totalMovies}</p>
                  <p className="stat-desc">Phim trong hệ thống</p>
                </div>
                
                <div className="stat-card">
                  <h3>❤️ Lượt Yêu Thích</h3>
                  <p className="stat-number">{stats.totalFavorites}</p>
                  <p className="stat-desc">Lượt thêm vào yêu thích</p>
                </div>
                
                <div className="stat-card">
                  <h3>💬 Bình Luận</h3>
                  <p className="stat-number">{stats.totalComments}</p>
                  <p className="stat-desc">Bình luận từ người dùng</p>
                </div>
                
                <div className="stat-card">
                  <h3>👥 Người Dùng</h3>
                  <p className="stat-number">{stats.uniqueUsers}</p>
                  <p className="stat-desc">Người dùng hoạt động</p>
                </div>
              </div>

              <div className="quick-actions">
                <h3>🚀 Hành Động Nhanh</h3>
                <div className="action-buttons">
                  <button 
                    onClick={() => setActiveTab('movies')}
                    className="action-btn primary"
                  >
                    ➕ Thêm Phim Mới
                  </button>
                  <button 
                    onClick={loadMovies}
                    className="action-btn secondary"
                  >
                    🔄 Làm Mới Dữ Liệu
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;