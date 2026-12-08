import { useEffect, useRef, useState } from "react";
import { useToast } from "../hooks/useToast";
import { getCurrentUser, updateCurrentUser } from "../services/userService";

const MAX_PROFILE_IMAGE_SIZE = 2 * 1024 * 1024;
const MAX_PROFILE_IMAGE_DIMENSION = 256;
const PROFILE_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const resizeProfileImage = (file) => new Promise((resolve, reject) => {
  const image = new Image();
  const objectUrl = URL.createObjectURL(file);

  image.onload = () => {
    URL.revokeObjectURL(objectUrl);
    try {
      if (!image.naturalWidth || !image.naturalHeight) {
        throw new Error("A imagem não possui dimensões válidas.");
      }

      const scale = Math.min(
        1,
        MAX_PROFILE_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

      const context = canvas.getContext("2d");
      if (!context) throw new Error("Não foi possível processar a imagem.");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("Não foi possível comprimir a imagem."));
          return;
        }

        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("Não foi possível ler a imagem processada."));
        };
        reader.onerror = () => reject(reader.error || new Error("Falha ao ler a imagem."));
        reader.readAsDataURL(blob);
      }, "image/webp", 0.82);
    } catch (error) {
      reject(error);
    }
  };
  image.onerror = () => {
    URL.revokeObjectURL(objectUrl);
    reject(new Error("Não foi possível abrir a imagem."));
  };
  image.src = objectUrl;
});

const formatDate = (value) => {
  if (!value) return "Não informado";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Não informado";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
};

export default function ProfilePage() {
  const [form, setForm] = useState({ username: "", email: "", profileImage: "" });
  const [userDetails, setUserDetails] = useState({ id: "", createdAt: "" });
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [processandoFoto, setProcessandoFoto] = useState(false);
  const [erro, setErro] = useState("");
  const photoInputRef = useRef(null);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => {
        if (active) {
          setForm({
            username: user.username ?? "",
            email: user.email ?? "",
            profileImage: user.profileImage ?? "",
          });
          setUserDetails({ id: user.id ?? "", createdAt: user.createdAt ?? "" });
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar perfil:", error);
        if (active) setErro("Não foi possível carregar seus dados. Tente novamente.");
      })
      .finally(() => {
        if (active) setCarregando(false);
      });

    return () => { active = false; };
  }, []);

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!PROFILE_IMAGE_TYPES.has(file.type)) {
      setErro("Escolha uma imagem JPG, PNG, WebP ou GIF.");
      return;
    }

    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
      setErro("A imagem deve ter no máximo 2 MB.");
      return;
    }

    setProcessandoFoto(true);
    try {
      const profileImage = await resizeProfileImage(file);
      setForm((current) => ({ ...current, profileImage }));
      setErro("");
    } catch (error) {
      console.error("Erro ao processar imagem de perfil:", error);
      setErro("Não foi possível carregar essa imagem. Tente novamente.");
    } finally {
      setProcessandoFoto(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (salvando || processandoFoto) return;

    setSalvando(true);
    setErro("");
    try {
      await updateCurrentUser({
        username: form.username.trim(),
        email: form.email.trim(),
        profileImage: form.profileImage,
      });
      showToast("Perfil atualizado com sucesso.");
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      setErro(error.response?.status === 409
        ? "Já existe uma conta com esse nome de usuário ou e-mail."
        : "Não foi possível salvar as alterações. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  const avatarInitial = (form.username || form.email || "U").trim().slice(0, 1).toUpperCase();

  return (
    <main className="min-h-screen bg-gray-50 p-5 pb-10 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-red-600">Conta</p>
          <h1 className="mt-1 text-3xl font-extrabold text-gray-800">Meu perfil</h1>
          <p className="mt-2 text-gray-500">Atualize suas informações pessoais.</p>
        </header>

        {carregando ? (
          <p role="status" className="rounded-2xl bg-white p-6 text-sm text-gray-500 shadow-sm">
            Carregando perfil...
          </p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(250px,0.8fr)_minmax(0,1.5fr)]">
            <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="relative mx-auto w-fit">
                {form.profileImage ? (
                  <img
                    src={form.profileImage}
                    alt={`Foto de perfil de ${form.username || "usuário"}`}
                    className="h-28 w-28 rounded-full object-cover ring-4 ring-red-50"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label={`Avatar de ${form.username || form.email || "usuário"}`}
                    className="flex h-28 w-28 items-center justify-center rounded-full bg-red-100 text-3xl font-bold text-red-700 ring-4 ring-red-50"
                  >
                    {avatarInitial}
                  </div>
                )}
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  aria-label="Selecionar foto de perfil"
                  onChange={handlePhotoChange}
                />
                <button
                  type="button"
                  title="Alterar foto de perfil"
                  aria-label="Alterar foto de perfil"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={processandoFoto || salvando}
                  className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-red-600 text-white shadow-md transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
                >
                  {processandoFoto ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
                      <circle cx="12" cy="13" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              <p className="mt-3 text-center text-xs text-gray-400">
                {processandoFoto ? "Preparando imagem..." : "JPG, PNG, WebP ou GIF · até 2 MB"}
              </p>
              {form.profileImage && (
                <button
                  type="button"
                  onClick={() => {
                    setForm((current) => ({ ...current, profileImage: "" }));
                    setErro("");
                  }}
                  className="mx-auto mt-2 block text-xs font-medium text-gray-500 transition hover:text-red-600"
                >
                  Remover foto
                </button>
              )}

              <div className="mt-6 text-center">
                <h2 className="break-words text-lg font-bold text-gray-800">
                  {form.username || "Seu nome"}
                </h2>
                <p className="mt-1 break-all text-sm text-gray-500">
                  {form.email || "seu@email.com"}
                </p>
              </div>

              <dl className="mt-6 divide-y divide-gray-100 border-t border-gray-100 text-sm">
                <div className="flex items-center justify-between gap-3 py-3">
                  <dt className="text-gray-500">Membro desde</dt>
                  <dd className="text-right font-medium text-gray-700">{formatDate(userDetails.createdAt)}</dd>
                </div>
                <div className="py-3">
                  <dt className="text-gray-500">ID da conta</dt>
                  <dd className="mt-1 break-all font-mono text-xs text-gray-700">
                    {userDetails.id || "Não informado"}
                  </dd>
                </div>
              </dl>
            </aside>

            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="border-b border-gray-100 pb-5">
                  <h2 className="text-lg font-bold text-gray-800">Editar informações</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    A prévia ao lado acompanha suas alterações.
                  </p>
                </div>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-gray-700">Nome de usuário</span>
                  <input
                    required
                    maxLength={50}
                    autoComplete="username"
                    value={form.username}
                    onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-3 text-gray-800 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-gray-700">E-mail</span>
                  <input
                    required
                    type="email"
                    maxLength={100}
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-3 text-gray-800 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </label>
                {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
                <button
                  type="submit"
                  disabled={salvando || processandoFoto}
                  className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
                >
                  {salvando ? "Salvando..." : "Salvar alterações"}
                </button>
              </form>
            </section>
          </div>
        )}
        {erro && carregando && <p role="alert" className="mt-4 text-sm text-red-700">{erro}</p>}
      </div>
    </main>
  );
}
