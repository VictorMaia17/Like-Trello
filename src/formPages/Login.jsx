import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import AuthCard from "../components/authCard/AuthCard";
import FormField from "../components/formField/FormField";
import { useToast } from "../hooks/useToast";
import { setItemStorage } from "../services/storage/localStorage";
import { searchUserByEmail } from "../services/userService";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const user = await searchUserByEmail(form.email.trim());
      if (!user?.id) {
        showToast("Usuário não encontrado.", "error");
        return;
      }

      setItemStorage("userId", String(user.id));
      showToast("Login realizado com sucesso.");
      navigate(destination, { replace: true });
    } catch (error) {
      console.error("Erro ao realizar login:", error);
      showToast(error.response?.status === 404
        ? "Usuário não encontrado."
        : "Não foi possível entrar. Verifique a conexão e tente novamente.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-red-500">
      <AuthCard>
        <form onSubmit={handleSubmit} noValidate className="w-full">
          <FormField
            label="email"
            type="email"
            id="idEmail"
            placeholder="exemplo@gmail.com"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            disabled={submitting}
          />
          <FormField
            label="senha"
            type="password"
            id="idSenha"
            placeholder="senha (não validada)"
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
            disabled={submitting}
          />

          <div className="mt-2 flex justify-between gap-8">
            <label className="flex cursor-pointer items-center gap-3 text-sm text-[#64748B]">
              <input type="checkbox" defaultChecked className="h-[18px] w-[18px] cursor-pointer accent-[#F0442E]" />
              <span>Lembrar de mim</span>
            </label>
            <span className="text-sm text-[#8B9BB5]">A senha não é validada pela API.</span>
          </div>

          <button
            id="btnEntrar"
            type="submit"
            disabled={submitting || !form.email.trim()}
            className="mt-3 w-full cursor-pointer rounded-md bg-[#E8442A] py-3 font-semibold text-white transition-colors hover:bg-[#C93820] disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? "ENTRANDO..." : "ENTRAR"}
          </button>
        </form>

        <p className="mt-1 text-center text-sm text-gray-500">
          Não tem uma conta?{" "}
          <Link to="/cadastro" className="font-medium text-[#E8442A] hover:underline">
            Cadastre-se
          </Link>
        </p>
      </AuthCard>
    </div>
  );
}