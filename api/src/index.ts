import { Hono } from "hono";
import { cors } from "hono/cors";
import { vValidator } from "@hono/valibot-validator";
import { AttendanceSchema, StudentSchema } from "./validations.js";
const app = new Hono().basePath("/api");

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyU_NUFZObhzKIV3j3nOBQftHh7Tq1QvjhEKwXW8P0br4hT_TxNi357PmKBvvTucUUJ/exec";

app.use(
  "/*",
  cors({
    origin: "http://localhost:5173", // Ajusta al puerto de tu frontend
    credentials: true,
  }),
);

app.post("/proxy/add_student", vValidator("json", StudentSchema), async (c) => {
  if (!GOOGLE_SCRIPT_URL) return c.json({ error: "Config URL missing" }, 500);

  try {
    const { name, dni, dni_type } = await c.req.json();

    console.log(dni_type);
    const newStudent = {
      "Nombre Completo": name,
      Cédula: `${dni_type}-${dni}`,
      action: "add_student",
    };

    const res = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(newStudent),
    });

    return c.json(await res.json());
  } catch (e) {
    return c.json({ success: false, error: "Connection error" }, 500);
  }
});

app.get("/proxy/get_students", async (c) => {
  if (!GOOGLE_SCRIPT_URL) return c.json({ error: "Config URL missing" }, 500);

  try {
    const action = "get_students";

    const res = await fetch(`${GOOGLE_SCRIPT_URL}?action=${action}`, {
      method: "GET",
      redirect: "follow",
    });

    if (!res.ok) throw new Error(`Error Google: ${res.status}`);
    const data = await res.json();
    return c.json(data);
  } catch (e) {
    return c.json({ success: false, error: "Connection error" }, 500);
  }
});

// ... (resto de tus endpoints)

app.get("/proxy/get_records", async (c) => {
  if (!GOOGLE_SCRIPT_URL) return c.json({ error: "Config URL missing" }, 500);

  try {
    const action = "get_records";

    // Es vital pasar el parámetro ?action= a Google
    const res = await fetch(`${GOOGLE_SCRIPT_URL}?action=${action}`, {
      method: "GET",
      redirect: "follow", // Google redirige internamente a una URL de googleusercontent
    });

    if (!res.ok) throw new Error(`Error Google: ${res.status}`);
    
    const data = await res.json();
    return c.json(data);
  } catch (e) {
    console.error("Error en /proxy/get_records:", e);
    return c.json({ success: false, error: "Connection error" }, 500);
  }
});

// ... (resto de tu app)

app.post("/proxy/register", async (c) => {
  if (!GOOGLE_SCRIPT_URL) return c.json({ error: "Config URL missing" }, 500);

  try {
    const { name, dni, timestamp } = await c.req.json();

    const newStudent = {
      Timestamp: timestamp,
      "Nombre Completo": name,
      Cédula: dni,
      action: "register",
    };

    const res = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(newStudent),
    });

    return c.json(await res.json());
  } catch (e) {
        console.log(e)

    return c.json({ success: false, error: "Connection error" }, 500);
  }
});

app.get("/proxy", (c) => c.text("Hono!"));

export default app;
