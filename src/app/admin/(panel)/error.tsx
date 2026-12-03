"use client";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
      <h1 className="text-lg font-bold text-red-800">Something went wrong</h1>
      <p className="mt-1 text-sm text-red-700">Your last change may not have been saved. Try again, and if it keeps happening, note the code below.</p>
      {error.digest && <p className="mt-2 font-mono text-xs text-red-600">Code: {error.digest}</p>}
      <button type="button" onClick={reset} className="btn-primary mt-4 !py-2">Try again</button>
    </div>
  );
}
