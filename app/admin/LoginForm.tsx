import { login } from "./actions";

export default function LoginForm({ error, configured }: { error?: string; configured: boolean }) {
  return (
    <div className="mx-auto max-w-sm px-5 py-20">
      <h1 className="text-2xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
        Admin sign in
      </h1>
      {!configured ? (
        <p className="mt-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          Admin access is not set up yet. Add an ADMIN_PASSWORD environment variable (at least 10 characters) in Vercel and
          redeploy.
        </p>
      ) : (
        <form action={login} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-gray-800">
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 focus:border-navy focus:outline-none"
            />
          </label>
          {error === "wrong" && <p className="text-sm text-red-700">Incorrect password.</p>}
          {error === "locked" && <p className="text-sm text-red-700">Too many attempts. Try again in 15 minutes.</p>}
          <button type="submit" className="w-full rounded-full bg-navy py-2.5 font-semibold text-white hover:bg-gold hover:text-navy">
            Sign in
          </button>
        </form>
      )}
    </div>
  );
}
