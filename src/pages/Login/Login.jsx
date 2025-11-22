import React, { useState } from 'react'
import './Login.css'
import logo from '../../assets/logo.png'
import { login, signup } from '../../firebase'
import netflix_spinner from '../../assets/netflix_spinner.gif'
import { Link, useNavigate } from "react-router-dom";

const Login = () => {

  const [signState, setSignState] = useState("Đăng nhập");
  const [name ,setName] = useState("");
  const [email ,setEmail] = useState("");
  const [password ,setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const user_auth = async(event)=>{
    event.preventDefault();
    setLoading(true);

    try {
      if(signState === "Đăng nhập"){
        await login(email, password);   // ← Nếu sai sẽ tự toast lỗi
        navigate("/");                  // ← ĐĂNG NHẬP THÀNH CÔNG → HOME
      } else {
        await signup(name, email, password);
        navigate("/");                  // ← ĐĂNG KÝ THÀNH CÔNG → HOME
      }
    }
    catch(e) {
      console.log("Lỗi login/signup:", e);
    }

    setLoading(false);
  }

  return (
    loading ? (
      <div className="login-spinner">
        <img src={netflix_spinner} alt="" />
      </div>
    ) :
    <div className='login'>
      <Link to="/">
        <img src={logo} alt="logo" style={{ cursor: "pointer" }} />
      </Link>

      <div className="login-form">
        <h1>{signState}</h1>

        <form onSubmit={user_auth}>  {/* <<< rất quan trọng! */}

          {signState === "Đăng ký" && (
            <input 
              value={name}
              onChange={(e)=> setName(e.target.value)}
              type="text"
              placeholder='Tên của bạn'
            />
          )}

          <input 
            value={email}
            onChange={(e)=> setEmail(e.target.value)}
            type="email"
            placeholder="Email"
          />

          <input
            value={password}
            onChange={(e)=> setPassword(e.target.value)}
            type="password"
            placeholder="Mật khẩu"
          />

          <button type='submit'>
            {signState}
          </button>

          <div className="form-help">
            <div className="remember">
              <input type="checkbox"/>
              <label>Ghi nhớ</label>
            </div>
            <p>Quên mật khẩu?</p>
          </div>
        </form>

        <div className="form-switch">
          {signState === "Đăng nhập" ? (
            <p>
              Chưa có tài khoản?{" "}
              <span onClick={() => setSignState("Đăng ký")}>  
                Đăng ký ngay
              </span>
            </p>
          ) : (
            <p>
              Đã có tài khoản?{" "}
              <span onClick={() => setSignState("Đăng nhập")}>
                Đăng nhập
              </span>
            </p>
          )}
        </div>

      </div>
    </div>
  )
}

export default Login
