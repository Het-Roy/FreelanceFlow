import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center space-y-4">
      <p className="eyebrow">404 ERROR</p>
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
        Record or Page Not Found
      </h1>
      <p className="text-xs text-neutral-500 max-w-sm mx-auto">
        The requested project, client, or workspace URL does not exist or may have been removed.
      </p>
      <div className="pt-2">
        <Link
          href="/"
          className="inline-flex items-center justify-center h-9 px-4 text-xs font-medium bg-neutral-900 text-white hover:bg-neutral-800"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}

