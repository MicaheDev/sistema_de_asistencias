import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import "./index.css";
import Home from "./pages/Home/Home";
import Students from "./pages/Students/Students";
import Assists from "./pages/Assists/Assists";
import Scan from "./pages/Scan/Scan";
import Scaffold from "./layouts/Scaffold";

const router = createBrowserRouter([
  {
    path: "/",
    Component: Scaffold,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        path: "/students",
        Component: Students,
      },
      {
        path: "/assists",
        Component: Assists,
      },
      {
        path: "/scan",
        Component: Scan,
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
