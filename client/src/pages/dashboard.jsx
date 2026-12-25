function DashboardPage({ session }) {
  const quickActions = [
    ["Problems", "Browse published coding problems."],
    ["My Collection", "Keep your saved problems in one place."],
    ["Create Problem", "Draft and publish a new challenge."],
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-card via-card to-primary/10 p-6 text-card-foreground shadow-xl shadow-primary/5 md:p-8">
        <div
          className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-primary/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 right-1/4 size-32 rounded-full bg-chart-2/10 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative">
          <span className="inline-flex rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
            Dashboard
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
            Welcome back, {session.user.name?.split(" ")[0] || "Developer"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Use the workspace navigation to browse problems, manage your
            collection, and create new coding challenges.
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {quickActions.map(([title, description], index) => (
          <article
            key={title}
            className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-5 text-card-foreground shadow-sm backdrop-blur transition-all hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/5"
          >
            <div
              className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
                index === 0
                  ? "from-primary to-chart-2"
                  : index === 1
                    ? "from-chart-2 to-chart-3"
                    : "from-chart-3 to-primary"
              }`}
            />
            <div className="absolute -right-10 -top-10 size-24 rounded-full bg-primary/5 blur-2xl transition-colors group-hover:bg-primary/10" />
            <h2 className="relative text-sm font-semibold">{title}</h2>
            <p className="relative mt-2 text-xs leading-5 text-muted-foreground">
              {description}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}

export default DashboardPage;
