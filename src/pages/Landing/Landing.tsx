import { Link } from "react-router";
import { SiteHeader } from "../../components/SiteHeader/SiteHeader";
import educationImg from "../../assets/undraw_education_3vwh.svg";
import "./Landing.css";

export default function Landing() {
  return (
    <div className="landing-page">
      <SiteHeader />

      <section className="headline">
        <article>
          <h1>
            <span>&#x2611;</span> Study smarter
          </h1>
          <h1>
            <span>&#x2611;</span> Stay Focused
          </h1>
          <h1>
            <span>&#x2611;</span> Move sharper
          </h1>
        </article>
      </section>

      <section className="subheadline">
        <img src={educationImg} alt="" />
        <h3>Your trusted study companion is here to save your grades</h3>
        <h3>Wanna know how?</h3>
        <Link to="/signup" className="cta">
          Get Started today
        </Link>
      </section>

      <footer className="landing-footer">
        <section>
          <h2>Support</h2>
          <ul>
            <li>
              <a href="#">Contact Us</a>
            </li>
            <li>
              <a href="#">About Us</a>
            </li>
            <li>
              <a href="#">Email</a>
            </li>
          </ul>
        </section>
        <section>
          <h2>Rules</h2>
          <ul>
            <li>
              <a href="#">Terms and Conditions</a>
            </li>
            <li>
              <a href="#">Privacy Policy</a>
            </li>
            <li>
              <a href="#">Copyright and Fair Use</a>
            </li>
          </ul>
        </section>
        <section>
          <h2>Join Us</h2>
          <ul>
            <li>
              <Link to="/signup">Signup</Link>
            </li>
            <li>
              <Link to="/login">Login</Link>
            </li>
            <li>
              <a href="mailto:wisdomchikwendu2005@gmail.com">Help</a>
            </li>
          </ul>
        </section>
      </footer>
    </div>
  );
}
