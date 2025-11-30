import { useLayoutEffect, useRef } from "react";

export function Dialog({
  open,
  children,
  onClose,
}: {
  open: boolean;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    if (open) {
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [open]);

  return (
    <dialog ref={dialogRef} className="modal" onCancel={onClose}>
      <div className="modal-box flex-col w-80 h-80">
        {children}
        <div className="modal-action flex justify-end">
          <button className="btn btn-primary cursor-pointer" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}
