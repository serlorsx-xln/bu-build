export function UserDisplayName({
  name,
  username,
  className,
}: {
  name: string;
  username: string;
  className?: string;
}) {
  return (
    <span className={className}>
      {name}
      <span className="font-normal text-muted-foreground">
        {" "}
        @{username}
      </span>
    </span>
  );
}
