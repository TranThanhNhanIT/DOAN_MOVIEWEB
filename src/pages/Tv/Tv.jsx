import React from "react";
import Navbar from "../../components/Navbar/Navbar";
import TitleCardsTv from "../../components/TitleCardsTV/TitleCardsTV";

const TV = () => {
  return (
    <div>
      <Navbar />
      <div style={{ paddingTop: 90 }}>
        <TitleCardsTv title="Đang Phát Hôm Nay" category="airing_today" type="tv" />
        <TitleCardsTv title="Đang Phát Sóng" category="on_the_air" type="tv" />
        <TitleCardsTv title="Thịnh hành" category="popular" type="tv" />
        <TitleCardsTv title="Được Đánh Giá Cao" category="top_rated" type="tv" />
      </div>
    </div>
  );
};

export default TV;
