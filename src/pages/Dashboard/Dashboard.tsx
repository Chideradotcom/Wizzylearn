import { NavLink, Outlet, useNavigate } from "react-router";
import { NavMenu } from "../../components/NavMenu/NavMenu";
import { useAuth } from "../../features/auth";
import { PomodoroProvider } from "../../features/pomodoro";
import { cn } from "../../lib/cn";
import defaultAvatar from "../../assets/istockphoto-1495088043-1024x1024.jpg";
import styles from "./Dashboard.module.css";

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
      <div className="bg-ink font-poppins text-off-white flex min-h-screen flex-col">
        <header className="bg-ink relative flex items-center justify-between gap-3 p-2.5">
          <h2 className="text-[1.5em] font-bold max-md:mr-auto max-md:text-[1.3rem]">
            WizzyLearn
          </h2>
          <NavMenu
            className="max-md:-order-1"
            listClassName="gap-5 max-md:pointer-events-none max-md:absolute max-md:top-full max-md:left-0 max-md:z-1000 max-md:w-full max-md:max-w-[180px] max-md:flex-col max-md:bg-black max-md:p-5 max-md:opacity-0 max-md:transition-opacity max-md:data-open:pointer-events-auto max-md:data-open:opacity-100"
          >
            {NAV_ITEMS.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(styles.navLink, isActive && styles.active, "relative")
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </NavMenu>

          {/* The bottom padding bridges the gap to the tooltip so hover isn't lost. */}
          <div
            className="group relative -mb-2.5 pb-2.5 outline-none"
            tabIndex={0}
          >
            <img
              src={user?.photoURL ?? defaultAvatar}
              alt={user ? `${user.name}'s profile` : "Profile"}
              className="size-10 cursor-pointer rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="pointer-events-none absolute top-[50px] right-2.5 z-10 bg-gray-500 p-2.5 opacity-0 transition-opacity group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100">
              <button
                type="button"
                className="hover:underline"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>

        <footer className="relative mt-auto flex justify-between gap-5 p-5 max-md:flex-col">
          <section className="max-w-[600px]">
            <h3 className="text-[1.17em] font-bold">
              "The most intelligent men... find their happiness... in effort;
              their delight is self-mastery; in them asceticism becomes second
              nature." - Friedrich Nietzche
            </h3>
          </section>
          <section className="flex flex-col items-center justify-center text-center">
            <a
              href="mailto:wisdomchikwendu2005@gmail.com"
              className="text-pink mb-2.5 underline"
            >
              Contact Us
            </a>
            <p>&copy; Property of WisCo. All rights reserved.</p>
          </section>
        </footer>
      </div>
    </PomodoroProvider>
  );
}
