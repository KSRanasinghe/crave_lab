import type { ReactNode } from "react"

// The shared drawing settings: no fill, and the same line thickness at every size.
function Drawing({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <svg
            viewBox="0 0 120 120"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            {children}
        </svg>
    )
}

export function BellPepper({ className }: { className?: string }) {
    return (
        <Drawing className={className}>
            <path d="M60 37C52 28 34 28 28 41C22 55 30 70 32 84C34 98 38 110 47 110C53 110 55 105 60 105C65 105 67 110 73 110C82 110 86 98 88 84C90 70 98 55 92 41C86 28 68 28 60 37Z" />
            <path d="M50 42C45 58 47 76 52 92M70 42C75 58 73 76 68 92" />
            <path d="M44 34C50 43 70 43 76 34" />
            <path d="M55 38C57 28 54 19 47 13L56 8C64 15 67 27 65 38" />
            <path d="M36 48C34 56 37 64 39 72" />
        </Drawing>
    )
}

export function Chilli({ className }: { className?: string }) {
    return (
        <Drawing className={className}>
            <path d="M71 36C62 44 64 56 58 68C50 85 36 98 14 106C46 109 76 95 90 70C97 57 98 46 92 38" />
            <path d="M71 36C75 27 89 28 92 38C87 43 83 38 80 42C77 37 74 41 71 36Z" />
            <path d="M83 30C83 21 88 13 97 10" />
            <path d="M83 52C80 66 71 78 58 87" />
        </Drawing>
    )
}

export function Tomato({ className }: { className?: string }) {
    return (
        <Drawing className={className}>
            <path d="M60 40C84 27 109 42 107 69C105 95 84 109 60 109C36 109 15 95 13 69C11 42 36 27 60 40Z" />
            <path d="M60 40C52 32 43 33 34 39C42 46 50 47 56 44C52 51 54 58 59 65C65 58 67 51 64 44C70 47 78 46 86 39C77 33 68 32 60 40Z" />
            <path d="M60 39C58 30 61 22 68 16" />
            <path d="M25 67C25 80 31 90 42 96" />
        </Drawing>
    )
}

// Where each leaf joins the stem, and which way it points.
const LEAVES = [
    { x: 32, y: 93, angle: -98 },
    { x: 32, y: 93, angle: 4 },
    { x: 49, y: 73, angle: -100 },
    { x: 49, y: 73, angle: 6 },
    { x: 67, y: 53, angle: -98 },
    { x: 67, y: 53, angle: 2 },
    { x: 86, y: 32, angle: -47 },
]

export function CurryLeaves({ className }: { className?: string }) {
    return (
        <Drawing className={className}>
            <path d="M16 113C36 88 58 62 86 32" />
            {LEAVES.map((leaf) => (
                <path
                    key={`${leaf.x} ${leaf.angle}`}
                    d="M0 0C8 -10 22 -10 32 0C22 10 8 10 0 0ZM0 0L23 0"
                    transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle})`}
                />
            ))}
        </Drawing>
    )
}
