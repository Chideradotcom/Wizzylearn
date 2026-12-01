import { NavLink, Outlet, useNavigate } from "react-router";
import { NavMenu } from "../../components/NavMenu/NavMenu";
import { useAuth } from "../../features/auth";
import { PomodoroProvider } from "../../features/pomodoro";
import defaultAvatar from "../../assets/istockphoto-1495088043-1024x1024.jpg";
import "./Dashboard.css";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Home", end: true },
  { to: "/dashboard/tasks", label: "Tasks" },
  { to: "/dashboard/flashcards", label: "Flashcard" },
  { to: "/dashboard/pomodoro", label: "Focus" },
  { to: "/dashboard/news", label: "News" },
];

/** Signed-in layout: header + the active feature (nested route) + footer. */
export default function Dashboard() {
  const { user, logOut } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logOut();
    void navigate("/login", { replace: true });
  }

  return (
    <PomodoroProvider>
      <div className="dashboard">
        <header className="dashboard-header">
          <h2 className="header-name">WizzyLearn</h2>
          <NavMenu>
            {NAV_ITEMS.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink to={to} end={end}>
                  {label}
                </NavLink>
              </li>
            ))}
          </NavMenu>
          <div className="profile" tabIndex={0}>
            <img
              src={user?.photoURL ?? defaultAvatar}
              alt={user ? `${user.name}'s profile` : "Profile"}
              className="profile-picture"
              referrerPolicy="no-referrer"
            />
            <div className="tooltip">
              <button type="button" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="dashboard-main">
          <Outlet />
        </main>

        <footer className="dashboard-footer">
          <section className="motivational-quotes">
            <h3>
              "The most intelligent men... find their happiness... in effort;
              their delight is self-mastery; in them asceticism becomes second
              nature." - Friedrich Nietzche
            </h3>
          </section>
          <section className="copyright">
            <a href="mailto:wisdomchikwendu2005@gmail.com">Contact Us</a>
            <p>&copy; Property of WisCo. All rights reserved.</p>
          </section>
        </footer>
      </div>
    </PomodoroProvider>
  );
}
