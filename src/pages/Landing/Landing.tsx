import { Link } from "react-router";
import { SiteHeader } from "../../components/SiteHeader/SiteHeader";
import educationImg from "../../assets/undraw_education_3vwh.svg";
import styles from "./Landing.module.css";

const HEADLINES = ["Study smarter", "Stay Focused", "Move sharper"];

const FOOTER_COLUMNS: {
  title: string;
  links: { label: string; to?: string; href?: string }[];
}[] = [
  {
    title: "Support",
    links: [
      { label: "Contact Us", href: "#" },
      { label: "About Us", href: "#" },
      { label: "Email", href: "#" },
    ],
  },
  {
    title: "Rules",
    links: [
      { label: "Terms and Conditions", href: "#" },
      { label: "Privacy Policy", href: "#" },
      { label: "Copyright and Fair Use", href: "#" },
    ],
  },
  {
    title: "Join Us",
    links: [
      { label: "Signup", to: "/signup" },
      { label: "Login", to: "/login" },
      { label: "Help", href: "mailto:wisdomchikwendu2005@gmail.com" },
    ],
  },
];

export default function Landing() {
  return (
    <div className="bg-navy font-roboto text-off-white min-h-screen px-2 pt-[108px] pb-[50px] max-md:pt-[90px]">
      <SiteHeader />

      <section className="grid place-items-center">
        <article
          className={`${styles.headline} grid h-[70vh] w-4/5 items-center rounded-[5px] p-2.5 max-md:h-auto max-md:px-[2vw] max-md:text-lg`}
        >
          {HEADLINES.map((text) => (
            <h1
              key={text}
              className="mt-[0.67em] mb-[50px] text-[2em] font-bold"
            >
              <span className="text-coral">&#x2611;</span> {text}
            </h1>
          ))}
        </article>
      </section>

      <section className="mt-[90px] flex flex-col items-center text-center max-md:mt-10 max-md:px-[2vw]">
        <img
          src={educationImg}
          alt=""
          className="w-[300px] max-md:w-[90vw] max-md:max-w-[350px]"
        />
        <h3 className="my-[1em] text-[1.17em] font-bold">
          Your trusted study companion is here to save your grades
        </h3>
        <h3 className="mb-[1em] text-[1.17em] font-bold">Wanna know how?</h3>
        <Link
          to="/signup"
          className="bg-coral grid h-[50px] w-[140px] place-items-center rounded-[5px] p-2.5 text-[0.85rem] transition-all duration-500 hover:w-[150px] max-md:h-[45px] max-md:w-full max-md:max-w-[300px] max-md:text-base max-md:hover:w-full"
        >
          Get Started today
        </Link>
      </section>

      <footer className="relative mt-[10%] flex justify-between gap-5 p-5 max-md:mt-10 max-md:flex-col max-md:px-[2vw]">
        {FOOTER_COLUMNS.map(({ title, links }) => (
          <section key={title}>
            <h2 className="my-[0.83em] text-[1.5em] font-bold">{title}</h2>
            <ul className="my-4">
              {links.map(({ label, to, href }) => (
                <li key={label} className="mb-2.5">
                  {to ? (
                    <Link to={to} className="hover:underline">
                      {label}
                    </Link>
                  ) : (
                    <a href={href} className="hover:underline">
                      {label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </footer>
    </div>
  );
}
