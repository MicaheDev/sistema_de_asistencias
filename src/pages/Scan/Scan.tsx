import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, Result } from "@zxing/library";

export default function Scan() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isProcessing = useRef(false);

  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const codeReader = new BrowserMultiFormatReader();

    if (videoRef.current) {
      codeReader.decodeFromVideoDevice(
        null,
        videoRef.current,
        async (result: Result, err) => {
          if (result && !isProcessing.current) {
            isProcessing.current = true;
            setLoading(true);
            setStatus("idle");

            // 1. Feedback de vibración (Patrón: 200ms)
            if ("vibrate" in navigator) {
              navigator.vibrate(200);
            }

            try {
              const data = JSON.parse(result.getText());

              const res = await register({
                timestamp: result.getTimestamp(),
                ...data,
              });

              setStatus("success");
              setMessage(`Asistencia: ${data.name}`);

              // Esperamos un poco antes de permitir el siguiente escaneo
              setTimeout(() => {
                isProcessing.current = false;
                setLoading(false);
                setStatus("idle");
              }, 3000);
            } catch (e) {
              setStatus("error");
              setMessage("Error al procesar el código o registro");
              setTimeout(() => {
                isProcessing.current = false;
                setLoading(false);
              }, 2000);
            }
          }
        },
      );
    }
    return () => codeReader.reset();
  }, []);

  async function register(data: any) {
    try {
      const res = await fetch("/api/proxy/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (result.success) {
        alert("Asistencia registrada");
      } else {
        alert(`${result["message"]}`);
        alert("Error: " + (JSON.stringify(result) || "Error"));
      }
    } catch (error) {
      console.log(error);
      alert(`${error}`);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center p-4 gap-6">
      <h1 className="text-2xl font-black text-slate-800">Control de Acceso</h1>

      <div className="relative w-full max-w-sm aspect-square overflow-hidden rounded-3xl border-4 border-white shadow-2xl bg-black">
        <video ref={videoRef} className="w-full h-full object-cover" />

        {/* Overlay Dinámico */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className={`w-64 h-64 border-2 transition-all duration-300 rounded-xl relative 
            ${
              status === "success"
                ? "border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.5)]"
                : status === "error"
                  ? "border-red-500"
                  : "border-white/50"
            }`}
          >
            {/* Esquinas con color dinámico */}
            <div
              className={`absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 rounded-tl-lg transition-colors
              ${status === "success" ? "border-green-500" : status === "error" ? "border-red-500" : "border-sky-500"}`}
            ></div>
            <div
              className={`absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 rounded-tr-lg transition-colors
              ${status === "success" ? "border-green-500" : status === "error" ? "border-red-500" : "border-sky-500"}`}
            ></div>
            <div
              className={`absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 rounded-bl-lg transition-colors
              ${status === "success" ? "border-green-500" : status === "error" ? "border-red-500" : "border-sky-500"}`}
            ></div>
            <div
              className={`absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 rounded-br-lg transition-colors
              ${status === "success" ? "border-green-500" : status === "error" ? "border-red-500" : "border-sky-500"}`}
            ></div>

            {/* Loader Central */}
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
                <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mensajes de Estado */}
      <div className="h-16 w-full max-w-sm">
        {status !== "idle" && (
          <div
            className={`flex flex-col items-center p-3 rounded-xl animate-bounce 
            ${status === "success" ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}
          >
            <p className="font-bold text-lg">
              {status === "success" ? "✅ ¡Registrado!" : "❌ Error"}
            </p>
            <p className="text-xs opacity-90">{message}</p>
          </div>
        )}
      </div>
    </div>
  );
}
