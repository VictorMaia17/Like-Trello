
export default function FormField({
    label,
    type,
    id,
    placeholder,
    value,
    onChange,
    error,
    disabled = false
}) {
    return (
        <div className="
            flex
            w-full
            flex-col
            gap-1"
        >

            <label
                htmlFor={id}
                className="text-[23px] font-semibold text-white mt-2"
            >
                {label}
            </label>

            <div className={`
                flex
                h-16
                items-center
                gap-2
                rounded-[10px]
                border
                bg-[#1F1F1F]
                px-4
                transition
                focus-within:ring-4
                ${error
                    ? "border-red-500 focus-within:ring-red-500/20"
                    : "border-gray-700 focus-within:border-[#E9000B] focus-within:ring-[#E9000B]/20"}
            `}>

                <input
                    type={type}
                    id={id}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    aria-invalid={error ? "true" : "false"}
                    aria-describedby={error ? `${id}-erro` : undefined}
                    className="
                        h-full
                        flex-1
                        border-none
                        bg-transparent
                        text-base
                        text-white
                        text-[20px]
                        font-semibold
                        outline-none
                        placeholder:text-gray-400
                        disabled:opacity-60"
                />
            </div>

            {error && (
                <span
                    id={`${id}-erro`}
                    role="alert"
                    className="text-xs text-red-400"
                >
                    {error}
                </span>
            )}
        </div>
    );
}
