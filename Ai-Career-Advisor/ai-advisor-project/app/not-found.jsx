export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <span className="text-sm uppercase tracking-widest text-muted-foreground">
        Error 404
      </span>

      <h1 className="mt-4 text-6xl font-extrabold">
        Lost?
      </h1>

      <p className="mt-3 max-w-md text-muted-foreground">
        The page you’re trying to reach doesn’t exist.  
        Let’s get you back on track.
      </p>

      <div className="mt-6 flex gap-4">
        <a
          href="/"
          className="rounded-lg bg-primary px-6 py-2 text-primary-foreground"
        >
          Home
        </a>

        <a
          href="/dashboard"
          className="rounded-lg border px-6 py-2"
        >
          Dashboard
        </a>
      </div>
    </div>
  )
}
