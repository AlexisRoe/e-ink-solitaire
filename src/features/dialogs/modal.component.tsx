import { type ReactNode, useEffect, useRef } from "react";

/** Props of {@link Modal}. */
interface ModalProps {
  /** Heading, also the dialog's accessible name. */
  title: string;
  /** Called on Escape. */
  onClose: () => void;
  /** Dialog content. */
  children: ReactNode;
  /** Control in the top right corner, next to the heading. */
  corner?: ReactNode;
  /** Use the wide box, e.g. for a row of tabs. */
  wide?: boolean;
  /** Keep everything but the `.scroll` area in place, e.g. for a long list. */
  list?: boolean;
  /** Fixed height, so the box never resizes with its content. */
  tall?: boolean;
  /** Centre the content, e.g. for the result of a game. */
  centered?: boolean;
  /** Text is being entered: on touch devices the box moves up, clear of the on-screen keyboard. */
  typing?: boolean;
}

/** Modal dialog shell: veil, framed box, focus on open, Escape closes. */
export function Modal({
  title,
  onClose,
  children,
  corner,
  wide = false,
  list = false,
  tall = false,
  centered = false,
  typing = false,
}: ModalProps) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    boxRef.current?.focus();
  }, []);

  useEffect(() => {
    /** Closes the dialog on Escape. */
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const boxClass = ["box", wide && "wide", list && "list", tall && "tall", centered && "centered"]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={typing ? "dlg typing" : "dlg"}>
      <div
        className={boxClass}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dlg-title"
        tabIndex={-1}
        ref={boxRef}
      >
        {corner ? (
          <div className="head">
            <h2 id="dlg-title">{title}</h2>
            {corner}
          </div>
        ) : (
          <h2 id="dlg-title">{title}</h2>
        )}
        {children}
      </div>
    </div>
  );
}
