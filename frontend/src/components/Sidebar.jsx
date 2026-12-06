import { NavLink } from 'react-router-dom'

function Sidebar() {
  const links = [
    { to: '/', label: 'Dashboard' },
    { to: '/districts', label: 'Districts' },
    { to: '/schools', label: 'Schools' },
    { to: '/attrition', label: 'Attrition' },
    { to: '/infrastructure', label: 'Infrastructure' },
    { to: '/about', label: 'About' }
  ]

  return (
    <aside className="card h-fit w-full p-4 lg:w-64">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">Navigation</h2>
      <nav className="space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `block rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
