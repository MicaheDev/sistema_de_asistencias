import { useForm } from "react-hook-form";
import { valibotResolver } from "@hookform/resolvers/valibot";
import type { InferOutput } from "valibot";
import { StudentSchema } from "../schemas/schema";

const formatVNDNI = (value: string) => {
  // 1. Limpiamos todo lo que no sea número
  const cleanValue = value.replace(/\D/g, "");

  // 2. Aplicamos el formato de miles con puntos
  return cleanValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

// Inferimos el tipo directamente del esquema de Valibot
type StudentFormData = InferOutput<typeof StudentSchema>;

type Props = {
  callback: () => void;
};

export default function NewStudentForm({ callback }: Props) {
  // Inicializamos el hook
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormData>({
    resolver: valibotResolver(StudentSchema),
    defaultValues: {
      name: "",
      dni: "",
      dni_type: "V",
    },
  });

  const onSubmit = async (data: StudentFormData) => {
    try {
      const res = await fetch("/api/proxy/add_student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, action: "add_student" }),
      });

      const result = await res.json();

      if (result.success) {
        callback();
      } else {
        alert("Error: " + (result.message || "Error"));
      }
    } catch (error) {
      console.error("Error enviando formulario:", error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col h-full overflow-y-auto p-4 gap-4 max-w-3xl mx-auto w-full justify-between"
    >
      <div className="flex flex-col gap-6">
        <h1 className="text-center text-2xl font-bold">Añadir Estudiante</h1>

        {/* Campo Nombre */}
        <div className="flex flex-col gap-2">
          <label className="font-black text-sm" htmlFor="name">
            Nombre Completo
          </label>
          <input
            {...register("name")}
            className={`h-12 px-4 border rounded-md outline-none transition-colors ${
              errors.name
                ? "border-red-500 bg-red-50"
                : "border-neutral-300 focus:border-sky-500"
            }`}
            id="name"
            placeholder="Juan Andres Martin Hernandez"
          />
          {errors.name && (
            <span className="text-red-500 text-xs font-bold">
              {errors.name.message}
            </span>
          )}
        </div>

        {/* Campo Cédula */}
        <div className="flex flex-col gap-2">
          <label className="font-black text-sm">Cédula de Identidad</label>

          <div className="flex items-start gap-4">
            <div className="flex flex-col gap-1">
              <select
                {...register("dni_type")}
                className="h-12 px-4 border border-neutral-300 rounded-md bg-white focus:border-sky-500 outline-none"
              >
                <option value="V">V</option>
                <option value="E">E</option>
              </select>
            </div>

            <div className="flex-1 flex flex-col gap-1">
              <input
                className={`h-12 px-4 border rounded-md outline-none transition-colors ${
                  errors.name
                    ? "border-red-500 bg-red-50"
                    : "border-neutral-300 focus:border-sky-500"
                }`}
                {...register("dni", {
                  onChange: (e) => {
                    // Formateamos en tiempo real mientras escribe
                    const formatted = formatVNDNI(e.target.value);
                    setValue("dni", formatted);
                  },
                })}
                placeholder="12.987.456"
              />
            </div>
          </div>
          {/* Mostramos el error de DNI si existe */}
          {errors.dni && (
            <span className="text-red-500 text-xs font-bold">
              {errors.dni.message}
            </span>
          )}
        </div>
      </div>

      <button
        disabled={isSubmitting}
        className="h-12 px-4 cursor-pointer bg-sky-500 hover:bg-sky-600 disabled:bg-neutral-400 rounded-md text-white font-black border border-neutral-300 transition-colors mt-4"
        type="submit"
      >
        {isSubmitting ? "Guardando..." : "Agregar Estudiante"}
      </button>
    </form>
  );
}
