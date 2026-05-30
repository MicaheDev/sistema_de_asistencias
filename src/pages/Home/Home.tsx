import { useEffect, useState } from "react";
import * as XLSX from "xlsx-js-style";

interface Record {
  timestamp: string;
  cédula: string;
  nombre_completo: string;
}

export default function Home() {
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const meses = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];

  useEffect(() => {
    setLoading(true);
    fetch("/api/proxy/get_records")
      .then((res) => res.json())
      .then((data: any[]) => {
        if (!Array.isArray(data)) return setRecords([]);
        setRecords(data);
      })
      .catch((err) => console.error("Error:", err))
      .finally(() => setLoading(false));
  }, []);

  const generateMonthlyReport = () => {
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const dateRange: Date[] = [];
    for (let i = 1; i <= daysInMonth; i++) {
      dateRange.push(new Date(selectedYear, selectedMonth, i));
    }

    const headerTitle = [
      `ASISTENCIA DE ${meses[selectedMonth].toUpperCase()} ${selectedYear}`,
    ];

    const dayInitials = [
      "",
      "",
      ...dateRange.map((d) =>
        d.toLocaleDateString("es-VE", { weekday: "narrow" }).toUpperCase(),
      ),
    ];

    const colNames = [
      "Nombre Completo",
      "Cédula",
      ...dateRange.map((d) => d.getDate().toString().padStart(2, "0")),
    ];

    const studentsMap = new Map();
    records.forEach((r) => studentsMap.set(r.cédula, r.nombre_completo));

    let maxNameLength = 15;
    let maxCedulaLength = 10;

    const rows = Array.from(studentsMap.entries()).map(([cedula, nombre]) => {
      const row = [nombre, cedula];
      if (nombre.length > maxNameLength) maxNameLength = nombre.length;
      if (cedula.length > maxCedulaLength) maxCedulaLength = cedula.length;

      dateRange.forEach((date) => {
        const isPresent = records.some((r) => {
          const rDate = new Date(r.timestamp);
          return (
            r.cédula === cedula &&
            rDate.getDate() === date.getDate() &&
            rDate.getMonth() === date.getMonth() &&
            rDate.getFullYear() === date.getFullYear()
          );
        });
        row.push(isPresent ? "P" : "");
      });
      return row;
    });

    const wsData = [headerTitle, dayInitials, colNames, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // --- ESTILOS ---
    const range = XLSX.utils.decode_range(ws["!ref"]!);

    for (let R = range.s.r; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cell_ref = XLSX.utils.encode_cell({ c: C, r: R });
        if (!ws[cell_ref]) continue;

        const isHeaderRow = R < 3; // Filas de Título, Iniciales y Nombres de campos
        const isStudentData = R >= 3 && C <= 1; // Celdas de Nombre y Cédula de los alumnos

        ws[cell_ref].s = {
          // Alineación: Centrado para todo excepto datos de estudiantes
          alignment: {
            horizontal: isStudentData ? "left" : "center",
            vertical: "center",
          },
          // Fuente y Relleno para encabezados
          ...(isHeaderRow && {
            font: { bold: true },
            fill: { fgColor: { rgb: "E9ECEF" } }, // Gris claro profesional
            border: {
              top: { style: "thin" },
              bottom: { style: "thin" },
              left: { style: "thin" },
              right: { style: "thin" },
            },
          }),
        };
      }
    }

    ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: daysInMonth + 1 } }];

    const colsConfig = [
      { wch: maxNameLength + 2 },
      { wch: maxCedulaLength + 2 },
    ];
    for (let i = 0; i < daysInMonth; i++) {
      colsConfig.push({ wch: 3.5 });
    }
    ws["!cols"] = colsConfig;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Asistencia");
    XLSX.writeFile(
      wb,
      `Asistencia_${meses[selectedMonth]}_${selectedYear}.xlsx`,
    );
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-6 bg-white min-h-screen">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          Reporte Escolar
        </h1>
        <p className="text-gray-500 mt-2">
          Generador automático de asistencia mensual
        </p>
      </div>

      <div className="bg-gray-50 p-8 rounded-2xl border border-gray-200 flex flex-col gap-6 w-full max-w-md shadow-sm">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase">
              Mes
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="border border-gray-300 p-3 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {meses.map(
                (m, i) =>
                  (i >= 8 || i <= 6) && (
                    <option key={i} value={i}>
                      {m}
                    </option>
                  ),
              )}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase">
              Año
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="border border-gray-300 p-3 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value={2025}>2025</option>
              <option value={2026}>2026</option>
            </select>
          </div>
        </div>

        <button
          onClick={generateMonthlyReport}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-md active:scale-95 disabled:bg-gray-300 disabled:shadow-none"
        >
          {loading ? "Cargando registros..." : "📥 Descargar Reporte"}
        </button>
      </div>
    </div>
  );
}
