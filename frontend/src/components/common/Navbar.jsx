import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { FaMoon, FaSearch, FaSignOutAlt, FaSun, FaUserCircle } from 'react-icons/fa';

const navLinkClass = ({ isActive }) =>
  `px-3 py-2 text-sm font-medium transition ${
    isActive ? 'text-primary' : 'text-gray-400 hover:text-primary'
  }`;

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const query = search.trim();
    navigate(query ? `/courses?search=${encodeURIComponent(query)}` : '/courses');
  };

  const dashboardLabel =
    user?.role === 'instructor'
      ? 'Instructor'
      : user?.role === 'admin'
        ? 'Admin'
        : 'Dashboard';

  return (
    <header className='sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur'>
      <nav className='px-4 md:px-8 py-3'>
        <div className='flex items-center gap-4'>
          <Link className='text-2xl font-black tracking-tight text-primary shrink-0' to='/'>
            EduFlow
          </Link>

          <div className='hidden lg:flex items-center gap-1 shrink-0'>
            <NavLink to='/courses' className={navLinkClass}>
              Browse
            </NavLink>
            {user && (
              <>
                <NavLink to='/dashboard' className={navLinkClass}>
                  {dashboardLabel}
                </NavLink>
                <NavLink to='/chat' className={navLinkClass}>
                  Chat
                </NavLink>
              </>
            )}
          </div>

          <form onSubmit={handleSearch} className='hidden md:block flex-1 max-w-2xl'>
            <label className='flex h-11 items-center gap-3 rounded-full border border-border bg-dark px-4 focus-within:border-primary transition'>
              <FaSearch className='text-gray-400 shrink-0' />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder='Search courses'
                className='w-full bg-transparent outline-none text-sm'
              />
            </label>
          </form>

          <div className='ml-auto flex items-center gap-2 shrink-0'>
            <button
              onClick={toggleTheme}
              className='grid h-10 w-10 place-items-center rounded-full border border-border hover:border-primary hover:text-primary transition'
              aria-label='Toggle light mode'
            >
              {theme === 'dark' ? <FaSun /> : <FaMoon />}
            </button>

            {user ? (
              <>
                <Link
                  to='/profile'
                  className='grid h-10 w-10 place-items-center rounded-full border border-border hover:border-primary hover:text-primary transition'
                  aria-label='Profile'
                >
                  <FaUserCircle className='text-xl' />
                </Link>
                <button
                  onClick={handleLogout}
                  className='grid h-10 w-10 place-items-center rounded-full border border-border hover:border-primary hover:text-primary transition'
                  aria-label='Logout'
                >
                  <FaSignOutAlt />
                </button>
              </>
            ) : (
              <>
                <Link
                  to='/login'
                  className='hidden sm:inline-flex h-10 items-center rounded-full border border-border px-4 text-sm font-semibold hover:border-primary hover:text-primary transition'
                >
                  Log in
                </Link>
                <Link
                  to='/register'
                  className='inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition'
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>

        <form onSubmit={handleSearch} className='mt-3 md:hidden'>
          <label className='flex h-11 items-center gap-3 rounded-full border border-border bg-dark px-4 focus-within:border-primary transition'>
            <FaSearch className='text-gray-400 shrink-0' />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Search courses'
              className='w-full bg-transparent outline-none text-sm'
            />
          </label>
        </form>
      </nav>
    </header>
  );
}
