import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import { clearAuthSession } from "../../services/storage/localStorage";
import { logoutUser } from "../../services/userService";
import NotificationCenter from "../notifications/NotificationCenter";

const links = [
  {
    to: "/dashboard",
    label: "Visão geral",
    icon: <path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z" />,
  },
  {
    to: "/projetos/arquivados",
    label: "Projetos arquivados",
    icon: <path d="M3 7h18v13H3zM2 4h20v3H2zM10 11h4" />,
  },
  {
    to: "/perfil",
    label: "Meu perfil",
    icon: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  },
];

export default function WorkspaceLayout() {
  const [menuAberto, setMenuAberto] = useState(false);
  const navigate = useNavigate();

  const sair = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Erro ao encerrar sessão:", error);
    } finally {
      clearAuthSession();
      navigate("/login", { replace: true });
    }
  };

  const closeMenu = () => setMenuAberto(false);

  return (
    <div className="workspace-layout">
      {menuAberto && (
        <button
          type="button"
          className="workspace-backdrop"
          aria-label="Fechar menu"
          onClick={closeMenu}
        />
      )}
      <aside className={`workspace-sidebar${menuAberto ? " workspace-sidebar-open" : ""}`}>
        <div className="workspace-brand">
          <span>Darutask</span>
          <button
            type="button"
            className="workspace-close"
            aria-label="Fechar menu"
            onClick={closeMenu}
          >
            ×
          </button>
        </div>

        <p className="workspace-section-label">MENU</p>
        <nav className="workspace-nav" aria-label="Navegação principal">
          {links.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              onClick={closeMenu}
              className={({ isActive }) => `workspace-nav-link${isActive ? " active" : ""}`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {icon}
              </svg>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button type="button" className="workspace-logout" onClick={sair}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 17l5-5-5-5M15 12H3M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>
          <span>Sair</span>
        </button>
      </aside>

      <div className="workspace-content">
        <NotificationCenter />
        <header className="workspace-mobile-header">
          <button type="button" aria-label="Abrir menu" onClick={() => setMenuAberto(true)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span>Fluxo</span>
        </header>
        <Outlet />
      </div>
    </div>
  );
}
