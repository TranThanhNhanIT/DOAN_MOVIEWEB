import React, { useEffect, useRef, useState } from 'react'
import './Navbar.css'
import logo from '../../assets/logo.png'
import search_icon from '../../assets/search_icon.svg'
import bell_icon from '../../assets/bell_icon.svg'
import profile_img from '../../assets/profile_img.png'
import caret_icon from '../../assets/caret_icon.svg'
import { logout } from '../../firebase'
import { auth } from "../../firebase";
import { Link } from "react-router-dom";

const Navbar = () => {

  const navRef = useRef();
  const [user, setUser] = useState(null);
  const [openMenu, setOpenMenu] = useState(false);

  // Danh sách admin emails (phải khớp với firebase.js)
  const ADMIN_EMAILS = ['admin@movieweb.com', 'your-email@gmail.com'];

  // Lấy user từ Firebase
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Hiệu ứng scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY >= 80) {
        navRef.current.classList.add('nav-dark');
      } else {
        navRef.current.classList.remove('nav-dark');
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className='navbar' ref={navRef}>
      <div className="navbar-left">
        <Link to="/">
          <img src={logo} alt="logo" style={{ cursor: "pointer" }} />
        </Link>

        <ul>
          <li><Link to="/">Trang chủ</Link></li>
          <li><Link to="/tv">Truyền hình</Link></li>
          <li><Link to="/movies">Phim mới</Link></li>
          <li><Link to="/kids">Thiếu nhi</Link></li>
          
          {/* THÊM ADMIN LINK VÀO ĐÂY - Chỉ hiển thị cho admin */}
          {user && ADMIN_EMAILS.includes(user.email) && (
            <li>
              <Link to="/admin" className="admin-nav-link">
                🛠️ Quản trị
              </Link>
            </li>
          )}
        </ul>
      </div>

      <div className="navbar-right">
        <img src={search_icon} className='icons' />
        <img src={bell_icon} className='icons' />

        {/* ❌ Chưa đăng nhập → Hiện nút Đăng nhập */}
        {!user && (
          <Link to="/login">
            <button className="login-btn">Đăng nhập</button>
          </Link>
        )}

        {/* ✅ Đã đăng nhập → Hiện avatar */}
        {user && (
          <div
            className="navbar-profile"
            onClick={() => setOpenMenu(!openMenu)}
          >
            <img src={profile_img} className='profile' />
            <img src={caret_icon} />

            <div className={`dropdown ${openMenu ? "show" : ""}`}>
              {/* Thêm thông tin admin trong dropdown */}
              {ADMIN_EMAILS.includes(user.email) && (
                <div className="admin-info">
                  <p><strong>Quản trị viên</strong></p>
                  <Link to="/admin" onClick={() => setOpenMenu(false)}>
                    🛠️ Trang quản trị
                  </Link>
                </div>
              )}
              <p onClick={() => logout()}>Đăng xuất</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Navbar