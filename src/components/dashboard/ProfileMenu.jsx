import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { removeAuthToken } from "../../services/storage/auth";
import { removeUserId, removeUsername, removeUserEmail } from "../../services/storage/userInfo";

import headerPerfilImage from "../../assets/headerPerfil.png";

export default function ProfileMenu() {
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const handleEsc = (e) => {
            if (e.key === "Escape") setOpen(false);
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEsc);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, []);

    const handleLogout = () => {
        
        removeAuthToken();
        removeUserId();
        removeUserEmail();
        removeUsername();
        setOpen(false);
        navigate("/login");
    };

    return (
        <div ref={menuRef} className="relative">

            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label="Abrir menu da conta"
                className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#E9000B] cursor-pointer hover:scale-105 transition-transform"
            >
                <img src={headerPerfilImage}/>
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-3 w-56 rounded-xl border border-gray-700 bg-[#2B2B2B] p-4 text-white shadow-lg"
                >
                    <p className="mb-3 font-semibold">Minha conta</p>

                    <Link
                        to="/perfil"
                        onClick={() => setOpen(false)}
                        role="menuitem"
                        className="flex items-center gap-3 rounded-md px-1 py-2 text-sm hover:bg-white/10"
                    >
                        Editar perfil
                    </Link>

                    <hr className="my-3 border-gray-600" />

                    <button
                        type="button"
                        onClick={handleLogout}
                        role="menuitem"
                        className="flex w-full items-center gap-3 rounded-md px-1 py-2 text-sm text-red-400 hover:bg-white/10 cursor-pointer"
                    >
                        Sair
                    </button>
                </div>
            )}
        </div>
    );
}