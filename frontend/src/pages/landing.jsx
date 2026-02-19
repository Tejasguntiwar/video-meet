import React from 'react'
import '../App.css'
import { Link } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'

export default function LandingPage() {

  const router = useNavigate();

  return (
    <div className='landingPageContainer'>
    <nav className='navbar'>
      <div className='navHeader'>
        <h2>Zvido Call</h2>
      </div>
      <div className='navList'>
        <p onClick={()=> {
          router("/qwer21");
        }}>Join as Guest</p>
        <p onClick={()=>{
            router("/auth")
          }}>Register</p>
        <div role='button'>
          <p onClick={()=>{
            router("/auth")
          }}>Login</p>
        </div>
      </div>
    </nav>
      <div className="landingMainContainer">
        <div>
          <h1><span style={{color:"#FF9839"}}>Connect</span> with your Loved Ones</h1>
          <p>Cover a distance by Zvido call</p>
          <div role='button'>
            <Link to={"/auth"}>Get Started</Link>
          </div>
        </div>
        <div>
          <img src="/mobile.png" alt="" />
        </div>
    </div>
    </div>
  )
}
