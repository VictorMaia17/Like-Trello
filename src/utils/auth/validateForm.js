export function validateForm({ username, email, password }) {
    const errors = {};

    if (!username.trim()) {
        errors.username = "Informe um nome de usuário.";
    } else if (username.trim().length < 3) {
        errors.username = "O usuário precisa ter pelo menos 3 caracteres.";
    } else if (username.trim().length > 50) {
        errors.username = "O usuário pode ter no máximo 50 caracteres.";
    }

    if (!email.trim()) {
        errors.email = "Informe seu e-mail.";
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
        errors.email = "E-mail inválido.";
    }

    if (!password) {
        errors.password = "Informe uma senha.";
    } else if (password.length < 6) {
        errors.password = "A senha precisa ter pelo menos 6 caracteres.";
    } else if (password.length > 72) {
        errors.password = "A senha pode ter no máximo 72 caracteres.";
    }

    return errors;
}