"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { registerCandidate } from "@/lib/api";
import { Eye, EyeOff } from "lucide-react";

export default function RegisterCandidatePage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [paternalSurname, setPaternalSurname] = useState("");
  const [maternalSurname, setMaternalSurname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [skills, setSkills] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [acceptResponsibility, setAcceptResponsibility] = useState(false);
  const allowedEmailDomains = [
    "@hotmail.com",
    "@outlook.com",
    "@gmail.com",
    "@yahoo.com",
    "@icloud.com",
    "@hotmail.com.mx",
    "@outlook.com.mx",
    "@gmail.com.mx",
    "@yahoo.com.mx",
  ];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !firstName.trim() ||
      !paternalSurname.trim() ||
      !email.trim() ||
      !password.trim()
    ) {
      toast.error("Nombre, apellido paterno, correo y contraseña son obligatorios");
      return;
    }

    if (password.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    if (password !== passwordConfirm) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    if (!acceptResponsibility) {
      toast.error("Debes aceptar la cláusula de responsabilidad para continuar");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const isAllowedEmail = allowedEmailDomains.some((domain) =>
      normalizedEmail.endsWith(domain)
    );

    if (!isAllowedEmail) {
      toast.error(
        "Solo se permiten correos @hotmail.com, @outlook.com, @gmail.com, @yahoo.com, @icloud.com o sus variantes @hotmail.com.mx, @outlook.com.mx, @gmail.com.mx, @yahoo.com.mx"
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const data = await registerCandidate({
        firstName: firstName.trim(),
        paternalSurname: paternalSurname.trim(),
        maternalSurname: maternalSurname.trim() || undefined,
        email: normalizedEmail,
        password,
        phone: phone.trim() || undefined,
        educationLevel: educationLevel.trim() || undefined,
        experienceYears: experienceYears
          ? Number(experienceYears)
          : undefined,
        skills: skills.trim() || undefined,
      });

      localStorage.setItem("bolsa_token", data.token);
      localStorage.setItem("bolsa_user", JSON.stringify(data.user));

      toast.success("Registro realizado correctamente");
      router.push("/portal/jobs");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo registrar el candidato"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <div className="mx-auto w-full max-w-3xl rounded-3xl bg-white p-8 shadow-xl">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Bolsa de Empleo
          </p>

          <h1 className="mt-2 text-3xl font-black text-slate-900">
            Registro de candidato
          </h1>

          <p className="mt-3 text-sm text-slate-600">
            Crea tu cuenta para postularte a las vacantes disponibles.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="text-sm font-bold text-slate-700">
              Nombre(s) *
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Apellido paterno *
            </label>
            <input
              type="text"
              value={paternalSurname}
              onChange={(event) => setPaternalSurname(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Apellido materno
            </label>
            <input
              type="text"
              value={maternalSurname}
              onChange={(event) => setMaternalSurname(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Correo electrónico *
            </label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Teléfono
            </label>
            <input
              type="text"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Escolaridad
            </label>
            <input
              type="text"
              value={educationLevel}
              onChange={(event) => setEducationLevel(event.target.value)}
              placeholder="Ej. Bachillerato, Licenciatura"
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Años de experiencia
            </label>
            <input
              type="number"
              min="0"
              value={experienceYears}
              onChange={(event) => setExperienceYears(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-sm font-bold text-slate-700">
              Habilidades
            </label>
            <textarea
              value={skills}
              onChange={(event) => setSkills(event.target.value)}
              placeholder="Ej. Atención al cliente, Excel, ventas..."
              rows={3}
              className="mt-2 w-full resize-none rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Contraseña *
            </label>

            <div className="relative mt-2">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 pr-12 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Confirmar contraseña *
            </label>

            <div className="relative mt-2">
              <input
                type={showPasswordConfirm ? "text" : "password"}
                value={passwordConfirm}
                onChange={(event) => setPasswordConfirm(event.target.value)}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 pr-12 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              />

              <button
                type="button"
                onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              >
                {showPasswordConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <label className="flex items-start gap-3 text-sm leading-6 text-slate-700">
              <input
                type="checkbox"
                checked={acceptResponsibility}
                onChange={(event) => setAcceptResponsibility(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300"
              />

              <span>
                La información proporcionada se puede catalogar como clasificada, ya sea reservada o confidencial, su manejo queda bajo la responsabilidad de la Dirección de Desarrollo y Fomento Económico; esto, de conformidad con lo establecido en los artículos 1; 2 fracciones II, III, IV y V; 3 fracción II, III, VIII, IX, XI, XXIX, XXXII, XXXIV, XXXVI; 8; 9; 10; 11; 12 y 16 fracciones I y II de la Ley de Protección de Datos Personales en Posesión de Sujetos Obligados de la Ciudad de México (LPDPPSOCDMX)
                Los datos personales con fines de archivo de interés público, investigación científica e histórica, o estadísticos no se considerarán incompatibles con la finalidad inicial. Así mismo, se le informa que sus datos no podrán ser difundidos sin su consentimiento expreso, salvo las excepciones previstas en la Ley; lo anterior, de conformidad con el Artículo 16 de la LPDPPSOCDMX.
                Le informo que podrá ejercer los derechos de Acceso, Rectificación, Cancelación y Oposición (ARCO), así como la revocación del consentimiento de la información en la Oficina de la Dirección de Desarrollo y Fomento Económico ubicada en Aldama y Mina, S/N, Planta Baja, Colonia Buenavista, C.P. 06350.
              </span>
            </label>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting || !acceptResponsibility}
              className="w-full rounded-2xl bg-slate-900 px-5 py-4 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Registrando..." : "Crear cuenta"}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          ¿Ya tienes cuenta?{" "}
          <Link
            href="/auth/login"
            className="font-bold text-slate-900 hover:underline"
          >
            Iniciar sesión
          </Link>
        </div>
      </div>
    </main>
  );
}
