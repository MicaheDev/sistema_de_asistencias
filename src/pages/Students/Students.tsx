import { ShareIcon, UserPlusIcon } from "@phosphor-icons/react";
import BottomSheet, {
  type BottomSheetHandle,
} from "../../common/components/BottomSheet";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

import * as htmlToImage from "html-to-image";
import NewStudentForm from "./forms/NewStudentForm";
import StudentsTable from "./components/StudentsTable";
import { jsPDF } from "jspdf";

type Props = {};

export default function Students({}: Props) {
  const ref = useRef<BottomSheetHandle|null>(null);
  const qrRef = useRef<BottomSheetHandle |null>(null);
  const qrContainerRef = useRef<HTMLDivElement |null>(null);
  const [selectedQr, setSelectedQr] = useState({ name: "", src: "" });
  const [students, setStudents] = useState<
    { cédula: string; nombre_completo: string; id: string }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch("/api/proxy/get_students")
      .then((res) => res.json())
      .then((data: any[]) => {
        if (!Array.isArray(data)) return setStudents([]);

        setStudents(data);
      })
      .catch((err) => console.error("error al cargar la base de datos:", err))
      .finally(() => setLoading(false));
  }, []);

  const generateQR = async (textQR: string) => {
    // Creamos el texto que contendrá el QR

    try {
      // Genera una URL de imagen en base64 (se queda en memoria)
      const url = await QRCode.toDataURL(textQR, {
        width: 300,
        margin: 2,
        color: {
          dark: "#0ea5e9", // Color de los cuadritos (Sky-500)
          light: "#ffffff",
        },
      });

      return url;
    } catch (err) {
      console.error("Error generando QR:", err);
    }
  };

  async function handleShowQr(name: string, dni: string) {
    const payload = JSON.stringify({
      dni,
      name,
    });
    const url = await generateQR(payload);

    if(!url) return
    setSelectedQr({ src: url, name });

    if (url && qrRef.current) {
      qrRef.current.setIsExpanded(true);
    }
  }

  const shareQR = async () => {
    if (!qrContainerRef.current) return;

    try {
      // 1. Convertir el div HTML a un Data URL (imagen)
      // Usamos pixelRatio: 2 para que se vea nítido en pantallas retina/móviles
      const dataUrl = await htmlToImage.toPng(qrContainerRef.current, {
        backgroundColor: "#ffffff",
        pixelRatio: 2,
      });

      // 2. Convertir ese Data URL a un Blob real
      const res = await fetch(dataUrl);
      const blob = await res.blob();

      // 3. Crear el archivo para compartir
      const file = new File([blob], `estudiante-${selectedQr.name}.png`, {
        type: "image/png",
      });

      // 4. Compartir
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `QR de ${selectedQr.name}`,
          text: "Credencial digital del estudiante",
        });
      } else {
        alert("Navegador no compatible con compartir archivos.");
      }
    } catch (error) {
      console.error("Error generando la imagen del carnet:", error);
    }
  };

  const shareAllQRs = async () => {
    if (students.length === 0) return alert("No hay estudiantes para exportar");

    const pdf = new jsPDF();
    const margin = 10;
    const qrSize = 50;
    const padding = 15;
    let x = margin;
    let y = margin;

    setLoading(true); // Reutilizamos tu estado de carga

    try {
      for (let i = 0; i < students.length; i++) {
        const student = students[i];
        const payload = JSON.stringify({
          dni: student.cédula,
          name: student.nombre_completo,
        });

        // Generamos el QR en base64 para el PDF
        const qrDataUrl = await generateQR(payload);

        if (qrDataUrl) {
          // Dibujar el QR
          pdf.addImage(qrDataUrl, "PNG", x, y, qrSize, qrSize);

          // Dibujar el nombre debajo del QR
          pdf.setFontSize(10);
          pdf.text(student.nombre_completo, x + qrSize / 2, y + qrSize + 5, {
            align: "center",
            maxWidth: qrSize,
          });

          // Lógica de cuadrícula (3 columnas por fila)
          x += qrSize + padding;
          if (x + qrSize > 210) {
            // 210mm es el ancho de una hoja A4
            x = margin;
            y += qrSize + padding + 10;
          }

          // Si se acaba el espacio en la página, creamos una nueva
          if (y + qrSize > 280) {
            pdf.addPage();
            x = margin;
            y = margin;
          }
        }
      }

      // 1. Obtener el PDF como ArrayBuffer
      const pdfOutput = pdf.output("arraybuffer");

      // 2. Crear el archivo para compartir
      const file = new File([pdfOutput], "QRs-Estudiantes.pdf", {
        type: "application/pdf",
      });

      // 3. Compartir
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Lista de QRs",
          text: "Aquí tienes el PDF con todos los códigos QR de los estudiantes.",
        });
      } else {
        // Fallback: Descargar si no se puede compartir (útil en PC)
        pdf.save("QRs-Estudiantes.pdf");
      }
    } catch (error) {
      console.error("Error al generar el PDF:", error);
      alert("Hubo un error al generar el PDF");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="w-full h-full">
        <div className="max-w-3xl w-full h-full mx-auto p-6 flex flex-col gap-4">
          <div className="flex itesm-center justify-between">
            <h1 className="text-xl">Mis estudiantes</h1>

            <div className="flex items-center gap-2">
              <button
                disabled={loading}
                onClick={shareAllQRs} // Cambiado aquí
                className={`w-8 h-8 bg-sky-500 cursor-pointer hover:bg-sky-400 rounded-md text-white flex items-center justify-center ${
                  loading ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <ShareIcon size={20} />
                )}
              </button>
              <button
                onClick={() => ref.current && ref.current.setIsExpanded(true)}
                className="w-8 h-8 bg-sky-500 cursor-pointer hover:bg-sky-400 rounded-md text-white"
              >
                <UserPlusIcon className="m-auto" size={20} />
              </button>
            </div>
          </div>

          <StudentsTable
            students={students}
            handleShowQr={handleShowQr}
            loading={loading}
          />
        </div>
      </div>

      <BottomSheet ref={qrRef}>
        <div className="w-full h-full p-4 flex flex-col justify-center items-center gap-6">
          {selectedQr && (
            <div ref={qrContainerRef} className="qr flex flex-col gap-2">
              {selectedQr.src ? (
                <img src={selectedQr.src} alt="Código QR" />
              ) : (
                <div className="w-64 h-64 bg-slate-100 animate-pulse rounded-md" /> // O simplemente null
              )}
              <h2 className="text-center text-2xl">{selectedQr.name}</h2>
            </div>
          )}

          <button
            className="h-12 px-4 rounded-md bg-sky-500 text-white font-black"
            onClick={shareQR}
          >
            Compartir
          </button>
        </div>
      </BottomSheet>

      {/* ESTUDENT FORM */}
      <BottomSheet ref={ref}>
        <NewStudentForm callback={() => ref.current && ref.current.setIsExpanded(false)} />
      </BottomSheet>
    </>
  );
}
