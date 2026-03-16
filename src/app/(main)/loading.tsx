export default function Loading() {
  return (
    <div className="flex h-screen items-center justify-center bg-bg-primary">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand border-t-transparent" />
        <p className="font-heading text-lg font-medium text-text-secondary animate-pulse">
          Summoning the Greats...
        </p>
      </div>
    </div>
  );
}
