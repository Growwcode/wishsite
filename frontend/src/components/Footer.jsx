import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-[#D5E3E0] bg-[#ECF4F2]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#064E4B]">
              <img src="/logo.png" alt="wishSite logo" className="h-8 w-8 rounded-lg object-contain" />
              <span>
                wishSite<span className="text-[#D98A16]">.</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#4E6765]">
              Little digital gifts for the people who matter most. Built for five-minute surprises that stay live forever.
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#4E6765]">Make</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#0B2524]">
              <li><Link to="/templates" className="hover:text-[#0D8A82]">Templates</Link></li>
              <li><a href="/#how" className="hover:text-[#0D8A82]">How it works</a></li>
              <li><a href="/#love-notes" className="hover:text-[#0D8A82]">Love notes</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#4E6765]">Help</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#0B2524]">
              <li><Link to="/faq" className="hover:text-[#0D8A82]">FAQ</Link></li>
              <li><Link to="/my-gifts" className="hover:text-[#0D8A82]">My gifts</Link></li>
              <li><Link to="/sign-in" className="hover:text-[#0D8A82]">Sign in</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#4E6765]">Gifts for</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#0B2524]">
              <li><Link to="/templates/for/Birthday" className="hover:text-[#0D8A82]">Birthday</Link></li>
              <li><Link to="/templates/for/Anniversary" className="hover:text-[#0D8A82]">Anniversary</Link></li>
              <li><Link to="/templates/for/Love%20letter" className="hover:text-[#0D8A82]">Love letter</Link></li>
              <li><Link to="/templates/for/Apology" className="hover:text-[#0D8A82]">Apology</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#CBE0DB] pt-6 text-xs text-[#4E6765] sm:flex-row">
          <span>© {new Date().getFullYear()} wishSite. All rights reserved.</span>
          <span className="inline-flex items-center gap-1.5">
            Crafted with <Sparkles className="h-3.5 w-3.5 text-[#D98A16]" /> for thoughtful gifting
          </span>
        </div>
      </div>
    </footer>
  );
}
