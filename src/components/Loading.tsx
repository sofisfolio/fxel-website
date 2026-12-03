export function Loading() {
  return <div className="container section muted">Loading…</div>;
}

export function ErrorBox({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <div className="container section">
      <div className="error">Something went wrong: {message}</div>
    </div>
  );
}
