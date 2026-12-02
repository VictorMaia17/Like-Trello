import { Link } from "react-router";
import { useState } from "react";
import profileImage from "../../assets/profile.png";
import leftArrowImage from "../../assets/leftArrow.png"
import FormField from "../../components/editProfile/FormField";

export default function EditProfile() {

    const [form, setForm] = useState({
        username: "",
        email: "",
        password: ""
    });

    const handleFormChange = (field) => (e) => {

        setForm((prev) => ({
            ...prev,
            [field]: e.target.value
        }));

    };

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

            <div className="flex flex-col justify-center items-center gap-4 mt-30 px-100">

                <div>
                    <img src={profileImage} alt="profile" className="w-30" />
                </div>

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
                <FormField 
                    label={"Nova senha"}
                    type={"password"}
                    id={"passwordId"}
                    value={form.password}
                    onChange={handleFormChange("password")}
                    />

                <button
                    type="submit"
                    className="w-full bg-[#E9000B] text-white font-semibold py-3 rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
                >
                    Salvar alterações
                </button>
            </div>
        </div>
    );
}