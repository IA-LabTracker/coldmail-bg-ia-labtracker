interface ErrorMessageProps {
  message: string;
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <p role="alert" className="rounded-xl bg-bad/10 px-4 py-3 text-sm text-danger">
      {message}
    </p>
  );
}
