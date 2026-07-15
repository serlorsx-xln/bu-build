export function fieldErrorId(field: string): string {
  return `${field.replace(/\./g, "-")}-error`;
}

export function FieldError({
  message,
  field,
  id,
}: {
  message?: string;
  field?: string;
  id?: string;
}) {
  if (!message) return null;
  const errorId = id ?? (field ? fieldErrorId(field) : undefined);
  return (
    <p id={errorId} role="alert" className="text-xs text-destructive">
      {message}
    </p>
  );
}
