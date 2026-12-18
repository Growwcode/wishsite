import { Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-[#E7DFD5] bg-[#F5EFE6]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <Link to="/" className="text-2xl font-bold tracking-tight text-[#1C1917]">
              Greet<span className="text-[#E14B65]">.</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#6B625B]">
              Little digital gifts for the people who matter most. Built for five-minute surprises that stay live forever.
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#6B625B]">Make</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#1C1917]">
              <li><Link to="/templates" className="hover:text-[#E14B65]">Templates</Link></li>
              <li><a href="/#how" className="hover:text-[#E14B65]">How it works</a></li>
              <li><a href="/#love-notes" className="hover:text-[#E14B65]">Love notes</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#6B625B]">Help</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#1C1917]">
              <li><Link to="/faq" className="hover:text-[#E14B65]">FAQ</Link></li>
              <li><Link to="/my-gifts" className="hover:text-[#E14B65]">My gifts</Link></li>
              <li><Link to="/sign-in" className="hover:text-[#E14B65]">Sign in</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#6B625B]">Gifts for</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#1C1917]">
              <li><Link to="/templates/for/Birthday" className="hover:text-[#E14B65]">Birthday</Link></li>
              <li><Link to="/templates/for/Anniversary" className="hover:text-[#E14B65]">Anniversary</Link></li>
              <li><Link to="/templates/for/Love%20letter" className="hover:text-[#E14B65]">Love letter</Link></li>
              <li><Link to="/templates/for/Apology" className="hover:text-[#E14B65]">Apology</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E4DAD0] pt-6 text-xs text-[#6B625B] sm:flex-row">
          <span>© {new Date().getFullYear()} Greet. All rights reserved.</span>
          <span className="inline-flex items-center gap-1.5">
            Made with <Heart className="h-3.5 w-3.5 fill-[#E14B65] text-[#E14B65]" /> for thoughtful gifting
          </span>
        </div>
      </div>
    </footer>
  );
}
