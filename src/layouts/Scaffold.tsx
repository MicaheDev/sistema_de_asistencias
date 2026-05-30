import {
  ArrowLeftIcon,
  CalendarCheckIcon,
  HouseIcon,
  ScanIcon,
  StudentIcon,
} from "@phosphor-icons/react";
import { Link, Outlet } from "react-router";
import { usePrevView } from "../common/store/usePrevView";

type Props = {};

export default function Scaffold({}: Props) {
  const hasPrev = usePrevView((state) => state.hasPrev);

  return (
    <div className="w-full h-svh text-sm overflow-hidden flex flex-col flex-1 justify-between bg-white">
      <div className="w-full h-20 shrink-0 border-b border-neutral-300">
        <div className="w-full px-6 h-full  max-w-3xl mx-auto flex items-center gap-4">
          {hasPrev && (
            <button onClick={() => window.history.back()}>
              <ArrowLeftIcon size={32} />
            </button>
          )}

          <h1 className="text-lg font-black">Control de Asistencias</h1>
        </div>
      </div>
      <main className="h-full overflow-hidden overflow-y-auto">
        <Outlet />
      </main>

      <div className="w-full h-20 border-t shrink-0 border-neutral-300">
        <div className="text-xs w-full px-6 py-4 h-full max-w-3xl mx-auto flex justify-center items-center gap-2">
          <Link
            to="/"
            className="h-min py-2 px-4 flex flex-col justify-center items-center rounded-md"
          >
            <HouseIcon className="m-auto" size={20} />
            <span>Inicio</span>
          </Link>

          <Link
            to="/students"
            className="h-min py-2 px-4 flex flex-col justify-center items-center rounded-md"
          >
            <StudentIcon className="m-auto" size={20} />
            <span>Estudiantes</span>
          </Link>

          <Link
            to="/assists"
            className="h-min py-2 px-4 flex flex-col justify-center items-center rounded-md"
          >
            <CalendarCheckIcon className="m-auto" size={20} />
            <span>Asistencias</span>
          </Link>
          <Link
            to="/scan"
            className="h-min py-2 px-4 flex flex-col justify-center items-center rounded-md"
          >
            <ScanIcon className="m-auto" size={20} />
            <span>Scanner</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
