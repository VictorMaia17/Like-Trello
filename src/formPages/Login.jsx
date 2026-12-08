import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import AuthCard from "../components/authCard/AuthCard";
import FormField from "../components/formField/FormField";
import { useToast } from "../hooks/useToast";
import { setAuthSession } from "../services/storage/localStorage";
import { findPendingProjectRedirect } from "../services/notificationService";
import { loginUser } from "../services/userService";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const email = form.email.trim();
    const errors = {};
    if (!email) {
      errors.email = "Informe seu e-mail.";
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      errors.email = "Informe um e-mail válido.";
    }
    if (!form.password) {
      errors.password = "Informe sua senha.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const session = await loginUser({ email, password: form.password });
      setAuthSession(session.accessToken, String(session.user.id));
      showToast("Login realizado com sucesso.");
      let nextRoute = destination;
      try {
        nextRoute = await findPendingProjectRedirect() || destination;
      } catch (notificationError) {
        console.error("Não foi possível verificar convites pendentes:", notificationError);
        showToast("Login realizado, mas não foi possível verificar convites. Confira suas notificações.", "error");
      }
      navigate(nextRoute, { replace: true });
    } catch (error) {
      console.error("Erro ao realizar login:", error);
      showToast(error.response?.status === 401
        ? "E-mail ou senha inválidos."
        : error.response?.status === 400
          ? "Revise os dados informados."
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
            onChange={(event) => {
              setForm((current) => ({ ...current, email: event.target.value }));
              setFieldErrors((current) => ({ ...current, email: undefined }));
            }}
            autoComplete="email"
            required
            maxLength={100}
            error={fieldErrors.email}
            disabled={submitting}
          />
          <FormField
            label="senha"
            type="password"
            id="idSenha"
            placeholder="senha"
            value={form.password}
            onChange={(event) => {
              setForm((current) => ({ ...current, password: event.target.value }));
              setFieldErrors((current) => ({ ...current, password: undefined }));
            }}
            autoComplete="current-password"
            required
            maxLength={72}
            error={fieldErrors.password}
            disabled={submitting}
          />

         
          <button
            id="btnEntrar"
            type="submit"
            disabled={submitting}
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