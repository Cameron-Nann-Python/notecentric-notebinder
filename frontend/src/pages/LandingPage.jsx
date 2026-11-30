import "../styles/Banner.css";
import "../styles/LandingPage.css"
import { Link, useNavigate } from "react-router-dom";

function LandingPage() {
  return (
    <div>
      <header className="banner" >
        <h1>NoteBinder</h1>
      </header>
      <div className="landing-container">

        <div className="landing-content">
          <Link to="/register">
            <button className="landing-button">Register</button>
          </Link>

          <Link to="/login">
            <button className="landing-button">Login</button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default LandingPage;