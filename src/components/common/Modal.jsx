import React, { useEffect, useId, useRef } from "react";
import { FiX } from "react-icons/fi";

const Modal = ({ isOpen, onClose, title, children }) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    const dialog = dialogRef.current;
    dialog.showModal();
    dialog.querySelector("input")?.focus();
    return () => dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[90%] max-w-[500px] overflow-y-auto rounded-2xl border border-glass-border bg-[#1e1e1e] p-0 text-text-primary backdrop:bg-black/70"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative p-8">
        <button
          type="button"
          aria-label="Close dialog"
          className="absolute top-4 right-4 rounded-full p-1 text-2xl hover:bg-white/10 focus-visible:outline focus-visible:outline-white"
          onClick={onClose}
        >
          <FiX aria-hidden="true" />
        </button>
        <h2 id={titleId} className="mb-8 text-center text-2xl font-medium text-text-headings">{title}</h2>
        {children}
      </div>
    </dialog>
  );
};

export default Modal;
