import { XIcon } from "@phosphor-icons/react";
import clsx from "clsx";
import { useImperativeHandle, useState, type ReactNode, type Ref } from "react";

export type BottomSheetHandle = {
  setIsExpanded: (value: boolean) => void;
};
type Props = {
  children: ReactNode;
  ref?: Ref<BottomSheetHandle>;
};

export default function BottomSheet({ children, ref }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  useImperativeHandle(ref, () => ({
    setIsExpanded: (value) => setIsExpanded(value),
  }));

  return (
    <div
      className={clsx(
        "fixed bottom-0 bg-white border border-neutral-300 inset-x-0 transition-all duration-300 w-full h-full flex shadow-2xl flex-col rounded-t-2xl",
        {
          "translate-y-0": isExpanded,
          "translate-y-full": !isExpanded,
        },
      )}
    >
      <div className="h-15 border-b shrink-0 border-neutral-300 w-full flex items-center justify-end px-2">
        <button onClick={() => setIsExpanded(false)} className="w-12 h-12 rounded-md hover:bg-neutral-200">
          <XIcon className="m-auto" size={20} />
        </button>
      </div>

        {children}
    </div>
  );
}
