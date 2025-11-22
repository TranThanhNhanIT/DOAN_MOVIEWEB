import React, { useState } from 'react'
import './Home.css'
import Navbar from '../../components/Navbar/Navbar'
import hero_banner from '../../assets/hero_banner.jpg'
import hero_title from '../../assets/hero_title.png'
import play_icon from '../../assets/play_icon.png'
import info_icon from '../../assets/info_icon.png'
import TitleCards from '../../components/TitleCards/TitleCards'
import Footer from '../../components/Footer/Footer'

const Home = () => {

  // Category đổi khi bấm menu
  const [category, setCategory] = useState("now_playing");

  return (
    <div className='home'>

      <Navbar setCategory={setCategory} />

      {/* ===== HERO BANNER ===== */}
      <div className="hero">
        <img src={hero_banner} alt="" className='banner-img' />

        <div className="hero-caption">
          <img src={hero_title} alt="" className='caption-img' />

          <p>
            Discovering his ties to a secret ancient order, 
            a young man living in modern Istanbul embarks on a quest 
            to save the city from an immortal enemy.
          </p>

          <div className="hero-btns">
            <button className='btn'>
              <img src={play_icon} alt="" /> Xem phim
            </button>

            <button className='btn dark-btn'>
              <img src={info_icon} alt="" /> Thông tin
            </button>
          </div>

          {/* Hàng phim đầu tiên dưới banner */}
          <TitleCards category={category} />
        </div>
      </div>

      {/* ===== TẤT CẢ HÀNG PHIM DƯỚI BANNER ===== */}
      <div className="more-cards">
        
        {/* Movie Section */}
        <TitleCards title="THỊNH HÀNH" category="popular" />
        <TitleCards title="ĐÁNH GIÁ CAO" category="top_rated" />
        <TitleCards title="PHIM SẮP CHIẾU" category="upcoming" />
        <TitleCards title="DÀNH CHO BẠN" category="now_playing" />

        TV Section
        <TitleCards title="TV Show Đang Phát Sóng" type="tv" category="on_the_air" />
        <TitleCards title="Phổ Biến Trên TV" type="tv" category="popular" />
        <TitleCards title="Top Rated TV" type="tv" category="top_rated" />
        <TitleCards title="Chiếu Hôm Nay" type="tv" category="airing_today" />

        <Footer />

      </div>

    </div>
  )
}

export default Home
