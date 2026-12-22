export function fieldErrorId(field: string): string {
  return `${field.replace(/\./g, "-")}-error`;
}

export function FieldError({
  message,
  field,
}: {
  message?: string;
  field?: string;
}) {
  if (!message) return null;
  return (
    <p
      id={field ? fieldErrorId(field) : undefined}
      role="alert"
      className="text-xs text-destructive"
    >
      {message}
    </p>
  );
}
