import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">
        AI Safety Project Directory
      </h1>
      <p className="max-w-2xl text-lg text-muted-foreground">
        Discover AI safety projects, share promising ideas, and find people to
        collaborate with.
      </p>
      <Link
        className="w-fit font-medium underline underline-offset-4"
        href="/projects"
      >
        Browse projects
      </Link>
    </main>
  );
}
