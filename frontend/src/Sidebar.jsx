import { NavLink, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  const links = [
    { name: "Dashboard", path: "/dashboard", icon: "▦" },
    { name: "Job Search", path: "/jobs", icon: "⌕" },
    { name: "Applications", path: "/applications", icon: "▤" },
    { name: "Saved Jobs", path: "/saved-jobs", icon: "♡" },
    { name: "Settings", path: "/settings", icon: "⚙" }
  ];

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }

  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white p-5 flex flex-col shrink-0">

      <h1 className="text-2xl font-bold mb-10">
        Job Agent
      </h1>

      <nav className="flex flex-col gap-3">
        {links.map(link => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-800"
              }`
            }
          >
            <span>{link.icon}</span>
            {link.name}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="mt-auto bg-red-600 hover:bg-red-700 rounded-lg py-3"
      >
        Logout
      </button>

    </aside>
  );
}

export default Sidebar;