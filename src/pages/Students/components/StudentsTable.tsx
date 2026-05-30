import { QrCodeIcon } from "@phosphor-icons/react";

type Props = {
  students: { cédula: string; nombre_completo: string; id: string }[];
  loading: boolean;
  handleShowQr: (name: string, dni: string) => void;
};

export default function StudentsTable({
  students,
  loading,
  handleShowQr,
}: Props) {
  return (
    <table className="w-full text-left text-xs">
      <thead className=" border-b">
        <tr>
          <th className="p-4">Nombre Completo</th>
          <th className="p-4">Cédula</th>
          <th className="p-4">QR</th>
        </tr>
      </thead>

      <tbody>
        {loading ? (
        <tr>
            <td colSpan={5} className="p-4 text-center">
            Cargando Lista...
          </td>
        </tr>
        ) : students.length <= 0 ? (
          <tr>
            <td colSpan={5} className="p-4 text-center">No hay resultados</td>
          </tr>
        ) : (
          students.map((student) => (
            <tr key={student.cédula}>
              <td className="p-4">{student.nombre_completo}</td>
              <td className="p-4 text-nowrap">{student["cédula"]}</td>
              <td className="p-4">
                <button
                  onClick={() =>
                    handleShowQr(student.nombre_completo, student["cédula"])
                  }
                  className="p-2 bg-sky-500 cursor-pointer hover:bg-sky-400 text-white rounded-md"
                >
                  <QrCodeIcon className="m-auto" />
                </button>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
