import { toast as sonnerToast } from "sonner";
import { CheckCircle2 } from "lucide-react";

interface ToastProps {
  id: string | number;
  title?: string;
  description: string;
  button?: {
    label: string;
    onClick: () => void;
  };
}

function Toast(props: ToastProps) {
  const { title, description, button, id } = props;

  return (
    <div className="flex rounded-lg bg-white shadow-lg ring-1 ring-black/5 w-full md:max-w-[364px] items-center p-4 font-sans">
      <div className="flex flex-1 items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-green-500" />
        <div className="w-full">
          {title && (
            <p className="text-sm font-medium text-gray-900">{title}</p>
          )}
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </div>
      {button && (
        <div className="ml-5 shrink-0 rounded-md text-sm font-medium text-indigo-600 hover:text-indigo-500 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-hidden">
          <button
            className="rounded bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-600 hover:bg-indigo-100"
            onClick={() => {
              button.onClick();
              sonnerToast.dismiss(id);
            }}
          >
            {button.label}
          </button>
        </div>
      )}
    </div>
  );
}

export function toast(toast: Omit<ToastProps, "id">) {
  return sonnerToast.custom(
    (id) => (
      <Toast
        id={id}
        title={toast.title}
        description={toast.description}
        button={toast.button}
      />
    ),
    {
      position: "bottom-center",
    }
  );
}

export function successToast(message: string) {
  return toast({
    description: message,
  });
}

export function errorToast(message: string) {
  return toast({
    title: "Eroare",
    description: message,
  });
}
