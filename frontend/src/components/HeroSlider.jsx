import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Home,
  ShoppingBag,
  MapPin,
} from "lucide-react";
import SearchBar from "./SearchBar.jsx";

const slides = [
  {
    title: "Your city. Your marketplace.",
    description:
      "Discover homes, pre-loved finds, local food, and services from people around Rajkot.",
    eyebrow: "WELCOME TO SERVEEASE",
    button: "Explore marketplace",
    href: "/browse",
    icon: ShoppingBag,
    gradient: "from-navy-900 via-navy-800 to-teal-700",
    accent: "bg-teal-400",
  },
  {
    title: "Find your next place in Rajkot.",
    description:
      "Explore rental properties, flats, shops, and PG accommodation across your favorite neighborhoods.",
    eyebrow: "PROPERTY & RENTALS",
    button: "Explore properties",
    href: "/browse?category=property-rentals",
    icon: Home,
    gradient: "from-slate-900 via-navy-800 to-indigo-800",
    accent: "bg-indigo-400",
  },
  {
    title: "Great discoveries, closer to home.",
    description:
      "Shop second-hand goods, discover homemade food, and connect with local service providers.",
    eyebrow: "SHOP LOCAL",
    button: "Discover listings",
    href: "/browse",
    icon: MapPin,
    gradient: "from-navy-900 via-teal-700 to-emerald-700",
    accent: "bg-emerald-400",
  },
];

export default function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reducedMotion) return;

    const timer = setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 5500);

    return () => clearInterval(timer);
  }, [paused, reducedMotion]);

  const slide = slides[active];
  const Icon = slide.icon;

  const changeSlide = (direction) => {
    setActive(
      (current) => (current + direction + slides.length) % slides.length,
    );
  };

  return (
    <section
      aria-label="Featured marketplace highlights"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
      className="relative overflow-hidden rounded-3xl shadow-xl"
    >
      <div
        className={`relative min-h-[440px] overflow-hidden bg-gradient-to-br ${slide.gradient} text-white transition-colors duration-700`}
      >
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-teal-300/10 blur-3xl" />

        <div className="relative z-10 grid min-h-[440px] items-center gap-8 px-7 py-14 sm:px-12 lg:grid-cols-[1.3fr_0.7fr] lg:px-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={reducedMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? {} : { opacity: 0, y: -18 }}
              transition={{ duration: 0.4 }}
              className="max-w-2xl space-y-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-widest text-teal-100">
                <MapPin size={14} />
                {slide.eyebrow}
              </span>

              <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                {slide.title}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {slide.description}
              </p>

              <Link
                to={slide.href}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-600"
              >
                {slide.button}
                <ArrowRight size={18} />
              </Link>
            </motion.div>
          </AnimatePresence>

          <div
            className="hidden items-center justify-center lg:flex"
            aria-hidden="true"
          >
            <motion.div
              key={`icon-${active}`}
              initial={
                reducedMotion ? false : { opacity: 0, scale: 0.8, rotate: -8 }
              }
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.55 }}
              className="flex h-56 w-56 items-center justify-center rounded-[3rem] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md"
            >
              <Icon size={110} strokeWidth={1.2} className="text-white/90" />
            </motion.div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-5 left-7 z-20 flex items-center gap-2 sm:left-12 lg:left-16">
        {slides.map((item, index) => (
          <button
            key={item.eyebrow}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Show slide ${index + 1}`}
            aria-current={index === active ? "true" : undefined}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === active
                ? "w-9 bg-teal-400"
                : "w-2 bg-white/40 hover:bg-white"
            }`}
          />
        ))}
      </div>

      <div className="absolute bottom-4 right-5 z-20 flex gap-2 sm:right-8">
        <button
          type="button"
          onClick={() => changeSlide(-1)}
          aria-label="Previous slide"
          className="rounded-full border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          onClick={() => changeSlide(1)}
          aria-label="Next slide"
          className="rounded-full border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </section>
  );
}
