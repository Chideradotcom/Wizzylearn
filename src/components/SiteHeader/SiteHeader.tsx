import { Link } from "react-router";
import { NavMenu } from "../NavMenu/NavMenu";
import "./SiteHeader.css";

/** Header used on the public pages (landing, login, signup). */
export function SiteHeader() {
  return (
    <header className="site-header">
      <h1>
        <Link to="/">WizzyLearn</Link>
      </h1>
      <NavMenu>
        <li>
          <Link to="/signup">Join Now</Link>
        </li>
        <li>
          <a href="#">About</a>
        </li>
        <li>
          <a href="#">FAQs</a>
        </li>
      </NavMenu>
    </header>
  );
}
