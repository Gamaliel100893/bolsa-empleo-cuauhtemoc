"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { registerCompany } from "@/lib/api";
import { Eye, EyeOff } from "lucide-react";

export default function RegisterCompanyPage() {
  const router = useRouter();

  const [businessName, setBusinessName] = useState("");
  const [commercialName, setCommercialName] = useState("");
  const [rfc, setRfc] = useState("");
  const [businessSector, setBusinessSector] = useState("");
  const [phone, setPhone] = useState("");
  const [interviewHours, setInterviewHours] = useState("");
  const [recruiterName, setRecruiterName] = useState("");
  const [street, setStreet] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [colony, setColony] = useState("");
  const [municipality, setMunicipality] = useState("Cuauhtémoc");
  const [state, setState] = useState("Ciudad de México");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [acceptResponsibility, setAcceptResponsibility] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!businessName.trim() || !email.trim() || !password.trim()) {
      toast.error("Razón social, correo y contraseña son obligatorios");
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

    try {
      setIsSubmitting(true);

      const data = await registerCompany({
        businessName: businessName.trim(),
        commercialName: commercialName.trim() || undefined,
        rfc: rfc.trim() || undefined,
        businessSector: businessSector.trim() || undefined,
        phone: phone.trim() || undefined,
        interviewHours: interviewHours.trim() || undefined,
        recruiterName: recruiterName.trim() || undefined,
        street: street.trim() || undefined,
        postalCode: postalCode.trim() || undefined,
        colony: colony.trim() || undefined,
        municipality: municipality.trim() || undefined,
        state: state.trim() || undefined,
        email: normalizedEmail,
        password,
      });

      localStorage.setItem("bolsa_token", data.token);
      localStorage.setItem("bolsa_user", JSON.stringify(data.user));

      toast.success("Empresa registrada correctamente. Quedará en revisión.");
      router.push("/company/dashboard");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo registrar la empresa"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10">
      <div className="mx-auto w-full max-w-5xl rounded-3xl bg-white p-8 shadow-xl">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Bolsa de Empleo
          </p>

          <h1 className="mt-2 text-3xl font-black text-slate-900">
            Registro de empresa
          </h1>

          <p className="mt-3 text-sm text-slate-600">
            Registra tu empresa para publicar vacantes una vez validada por la administración.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="text-sm font-bold text-slate-700">
              Razón social *
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Nombre comercial
            </label>
            <input
              type="text"
              value={commercialName}
              onChange={(event) => setCommercialName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              RFC
            </label>
            <input
              type="text"
              value={rfc}
              onChange={(event) => setRfc(event.target.value.toUpperCase())}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Giro comercial
            </label>
            <input
              type="text"
              value={businessSector}
              onChange={(event) => setBusinessSector(event.target.value)}
              placeholder="Ej. Servicios, comercio, alimentos..."
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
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
              Responsable / reclutador
            </label>
            <input
              type="text"
              value={recruiterName}
              onChange={(event) => setRecruiterName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Horario de entrevista
            </label>
            <input
              type="text"
              value={interviewHours}
              onChange={(event) => setInterviewHours(event.target.value)}
              placeholder="Ej. Lunes a viernes de 09:00 a 15:00"
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-sm font-bold text-slate-700">
              Calle y número
            </label>
            <input
              type="text"
              value={street}
              onChange={(event) => setStreet(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Código postal
            </label>
            <input
              type="text"
              value={postalCode}
              onChange={(event) => setPostalCode(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Colonia
            </label>
            <input
              type="text"
              value={colony}
              onChange={(event) => setColony(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Alcaldía / Municipio
            </label>
            <input
              type="text"
              value={municipality}
              onChange={(event) => setMunicipality(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Estado
            </label>
            <input
              type="text"
              value={state}
              onChange={(event) => setState(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700">
              Correo de acceso *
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
              {isSubmitting ? "Registrando..." : "Registrar empresa"}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          ¿Ya tienes cuenta?{" "}
          <Link href="/auth/login" className="font-bold text-slate-900 hover:underline">
            Iniciar sesión
          </Link>
        </div>
      </div>
    </main>
  );
}
