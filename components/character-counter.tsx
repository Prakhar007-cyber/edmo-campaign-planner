export function CharacterCounter({ length, limit }: { length: number; limit: number }) {
  return (
    <span
      className={`text-sm tabular-nums ${
        length > limit ? "font-medium text-destructive" : "text-muted-foreground"
      }`}
    >
      {length}/{limit}
    </span>
  );
}
