import React from 'react'
import './Footer.css'
import youtube_icon from '../../assets/youtube_icon.png'
import facebook_icon from '../../assets/facebook_icon.png'
import instagram_icon from '../../assets/instagram_icon.png'
import twitter_icon from '../../assets/twitter_icon.png'

const Footer = () => {
  return (
    <div className="footer">

      <div className="footer-icons">
        <img src={facebook_icon} alt="" />
        <img src={instagram_icon} alt="" />
        <img src={twitter_icon} alt="" />
        <img src={youtube_icon} alt="" />
      </div>

      <div className="footer-links">
        <p>Audio và Phụ đề</p>
        <p>Trung tâm trợ giúp</p>
        <p>Điều khoản sử dụng</p>
        <p>Quyền riêng tư</p>
        <p>Tùy chọn cookie</p>
        <p>Thông tin doanh nghiệp</p>
      </div>

      <p className="footer-copy">© 2024 Movie App – Clone Netflix</p>

    </div>
  )
}

export default Footer
