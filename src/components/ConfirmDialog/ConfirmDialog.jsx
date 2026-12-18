
import { useEffect, useRef } from "react";
import "./ConfirmDialog.css";

//todo: add later, when clicking cancel reservation
export default function ConfirmDialog({ title, msg, confirmMsg,
    isOpen, //Controlled component
    onConfirm,
    onClose
}) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (isOpen && !dialog.open) {
            dialog.showModal();
        } else if (!isOpen && dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    function handleBackdropClick(e) {
        if (e.target === dialogRef.current) {
            onClose();
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className="confirmDialog"
            onClick={handleBackdropClick}
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
        >
            <h3>{title}</h3>

            <p>
                {msg}
            </p>

            <div className="dialogActions">
                <button onClick={onClose}>
                    Go Back
                </button>

                <button
                    className="dialogConfirm"
                    onClick={onConfirm}
                >
                    {confirmMsg}
                </button>
            </div>
        </dialog>
    );
}
