import { Link } from "react-router";
import { useAuth } from "../../features/auth";
import "./DashboardHome.css";

const CARDS = [
  { to: "tasks", label: "Tasks 📋" },
  { to: "flashcards", label: "Flashcards 🧠" },
  { to: "pomodoro", label: "Pomodoro ⏱️" },
  { to: "news", label: "News 📅" },
];

/** The dashboard's index route: greeting + shortcuts to each feature. */
export default function DashboardHome() {
  const { user } = useAuth();

  return (
    <>
      <section className="markdown">
        <h1>Welcome back, {user?.name ?? "friend"}</h1>
        <p>Let's push further this week!</p>
        <Link to="pomodoro">Start today's Session</Link>
      </section>
      <section className="cards">
        {CARDS.map(({ to, label }) => (
          <Link key={to} to={to} className="card">
            {label}
          </Link>
        ))}
      </section>
    </>
  );
}
