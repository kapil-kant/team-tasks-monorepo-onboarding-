interface ConfirmButtonProps {
  label: string;
  question: string;
  onConfirm: () => void;
}

export function ConfirmButton({ label, question, onConfirm }: ConfirmButtonProps) {
  return (
    <button
      type="button"
      onClick={() => {
        if (window.confirm(question)) {
          onConfirm();
        }
      }}
    >
      {label}
    </button>
  );
}
