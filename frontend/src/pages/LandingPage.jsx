import { Link } from 'react-router-dom';
import { CATEGORIES } from '../app/categories.js';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.js';

const PROMISES = [
  { title: 'Local by default', body: 'Every ad comes from someone in Rajkot, so you can meet, see it and settle in person.' },
  { title: 'One account for everything', body: 'The same login lets you browse, post an ad and contact sellers. There is no separate seller signup.' },
  { title: 'Made for how Rajkot talks', body: 'Categories already carry Gujarati names, and full Gujarati pages are on the way.' },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-24">
        <div>
          <h1 className="font-display text-4xl leading-[1.1] text-ink-900 sm:text-5xl lg:text-6xl">
            Buy, sell, rent and hire without leaving Rajkot.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-700">
            ServeEase is a local classifieds board for flats, second-hand finds, home-cooked food, repairs, vehicles and
            jobs. Open an account and be ready when listings go live.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            {user ? (
              <Button as={Link} to="/dashboard">
                Go to your dashboard
              </Button>
            ) : (
              <>
                <Button as={Link} to="/register">
                  Create a free account
                </Button>
                <Button as={Link} to="/login" variant="secondary">
                  Log in
                </Button>
              </>
            )}
          </div>
        </div>

        {/* The classifieds column: the one memorable element of the page. */}
        <aside aria-labelledby="categories-heading" className="rounded-xl border border-paper-200 border-l-4 border-l-olive-600 bg-paper-100 p-6 sm:p-8">
          <h2 id="categories-heading" className="font-display text-xl text-ink-900">
            What you'll find here
          </h2>
          <ul className="mt-4 divide-y divide-paper-300">
            {CATEGORIES.map((category) => (
              <li key={category.id} className="flex flex-col gap-0.5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <div>
                  <p className="font-medium text-ink-900">{category.en}</p>
                  <p className="text-sm text-ink-500">{category.examples}</p>
                </div>
                <p lang="gu" className="text-olive-700 sm:text-right">
                  {category.gu}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink-500">Listings open soon.</p>
        </aside>
      </section>

      <section className="border-t border-paper-200 bg-paper-100">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3">
          {PROMISES.map((promise) => (
            <div key={promise.title}>
              <h2 className="font-display text-xl text-ink-900">{promise.title}</h2>
              <p className="mt-2 leading-relaxed text-ink-700">{promise.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
