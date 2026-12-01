import { Link } from "react-router";
import { useAuth } from "../../features/auth";
import styles from "./DashboardHome.module.css";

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
      <section className="from-violet to-pink my-5 bg-linear-to-r px-5 py-[50px] text-center leading-[50px]">
        <h1 className="mb-2.5 text-[2rem] font-bold max-md:text-[1.6rem] max-md:leading-tight">
          Welcome back, {user?.name ?? "friend"}
        </h1>
        <p className="text-[1.2rem]">Let's push further this week!</p>
        <Link
          to="pomodoro"
          className="bg-off-white text-violet rounded-lg p-[7px]"
        >
          Start today's Session
        </Link>
      </section>
      <section className="mx-5 my-[30px] grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-5 max-md:mx-2.5 max-md:my-5 max-md:grid-cols-1 max-md:gap-[30px]">
        {CARDS.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={`${styles.card} bg-ink rounded-[15px] p-[30px] text-center max-md:p-5 max-md:text-lg`}
          >
            {label}
          </Link>
        ))}
      </section>
    </>
  );
}
