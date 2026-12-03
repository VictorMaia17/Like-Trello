import { Link, useNavigate } from "react-router";
import { useState } from "react";
import { useToast } from "../../hooks/useToast";
import { getUserId, getUsername, getUserEmail } from "../../services/storage/userInfo";
import profileImage from "../../assets/profile.png";
import leftArrowImage from "../../assets/leftArrow.png"
import FormField from "../../components/editProfile/FormField";
import { editUserInfo } from "../../services/userService";

export default function EditProfile() {

    const { showToast } = useToast();
    const navigate = useNavigate();
    const destination = "/dashboard";

    const [form, setForm] = useState({
        username: getUsername(),
        email: getUserEmail(),
    });

    const handleFormChange = (field) => (e) => {

        setForm((prev) => ({
            ...prev,
            [field]: e.target.value
        }));

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try{

            console.log(getUserId());
            const response = await editUserInfo(
                getUserId(),
                {
                    username: form.username,
                    email: form.email
                });

            console.log("atualização realizada!", response);
            showToast("informações atualizadas com sucesso!");
            navigate(destination);
        }
        catch (error) {
            console.error("Erro ao realizar edição", error);
        }
    }

    return (
        <div className="min-h-screen bg-black text-white">

            <div className="flex pl-10 pt-5 items-center gap-5 text-2xl font-semibold">
                
                <Link
                    to="/dashboard"
                    className="
                        flex
                        items-center
                        justify-center
                        rounded-full
                        p-2
                        hover:bg-gray-800
                        hover:scale-110
                        transition-all
                        duration-200
                        cursor-pointer">
                    <img
                        src={leftArrowImage}
                        alt="Voltar"
                        className="w-12"
                    />

                </Link>

                <span>Meu Perfil</span>

            </div>

            <div className="flex flex-col items-center mt-10">

                <div>
                    <img src={profileImage} alt="profile" className="w-30 pb-5" />
                </div>

                <form onSubmit={handleSubmit} className="w-full max-w-lg">

                    <div className="flex flex-col gap-6">

                    <FormField 
                        label={"Nome"}
                        type={"text"}
                        id={"usernameId"}
                        value={form.username}
                        onChange={handleFormChange("username")}
                    />
                    <FormField 
                        label={"E-mail"} 
                        type={"email"}
                        id={"emailId"}
                        value={form.email}
                        onChange={handleFormChange("email")}                
                    />

                    <button
                        type="submit"
                        className="w-full bg-[#E9000B] text-white font-semibold py-3 rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
                    >
                        Salvar alterações
                    </button>

                    </div>

                </form>

            </div>
        </div>
    );
}