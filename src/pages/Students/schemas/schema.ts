import {  minLength, object, picklist, pipe, string, trim } from "valibot";

export const StudentSchema = object({
  name: pipe(string(), trim(), minLength(2, "Nombre demasiado corto")),
  dni: pipe(string(), trim(), minLength(5, "Cédula inválida")),
  dni_type: picklist(["V", "E"], "Tipo de documento inválido"),
});

// Esquema para el registro de asistencia (desde el scanner)
export const AttendanceSchema = object({
  name: pipe(string(), trim(), minLength(2, "Nombre requerido")),
  dni: pipe(string(), trim(), minLength(5, "Cédula requerida")),
  timestamp: pipe(string()),
});
