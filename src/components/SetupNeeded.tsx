export function SetupNeeded() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-plane px-4 text-ink">
      <div className="max-w-md rounded-lg border border-hairline bg-surface p-6">
        <h1 className="text-lg font-semibold text-ink">Supabase not configured</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Copy <code className="rounded bg-plane px-1 py-0.5">.env.example</code> to{' '}
          <code className="rounded bg-plane px-1 py-0.5">.env</code> and fill in your Supabase
          project's URL and anon key, then restart the dev server.
        </p>
      </div>
    </div>
  )
}
