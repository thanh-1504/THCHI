import { Link } from 'react-router';
import mascot from '../assets/mascot.webp';
import { BRAND_NAME } from '../config/brand';

export function Header() {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-17 max-w-[1072px] items-center px-4 min-[1104px]:px-0">
        <Link to="/" className="flex items-center gap-3 rounded-lg text-xl font-bold">
          <img src={mascot} alt="" className="h-10 w-9 object-contain" />
          {BRAND_NAME}
        </Link>
      </div>
    </header>
  );
}
