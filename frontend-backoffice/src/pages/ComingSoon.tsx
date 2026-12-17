// Stand-in for a screen that isn't built yet (#38-40 build the real ones).
// Keeps the nav/routes fully wired now, so those issues just swap this out.
export default function ComingSoon({ title }: { title: string }) {
    return (
        <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
            <h1 className="text-xl font-semibold">{title}</h1>
            <p className="text-muted-foreground text-sm">This screen isn't built yet.</p>
        </div>
    )
}
