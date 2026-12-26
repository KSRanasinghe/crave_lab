// The delivery scooter. The dark fill hides the lines behind each part.
export default function Scooter({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 230 160"
            fill="var(--card)"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            {/* Wind lines behind the scooter. */}
            <path className="text-white/40" stroke="currentColor" d="M2 62H16M0 86H12M4 110H18" />

            {/* Wheels. */}
            <circle cx="60" cy="136" r="21" />
            <circle cx="60" cy="136" r="7" />
            <circle cx="186" cy="136" r="21" />
            <circle cx="186" cy="136" r="7" />

            {/* Front fork, front cover, floor and back body. */}
            <path d="M170 74L186 136" />
            <path d="M160 130C162 108 204 102 210 128C196 118 176 118 160 130Z" />
            <path d="M30 122C28 100 46 90 68 90H112C114 108 118 116 130 116H142C150 116 153 112 156 104L166 60C172 58 178 62 178 68L168 118C166 128 160 132 150 132H90C88 114 76 108 62 108C46 108 36 114 30 122Z" />
            <path d="M172 72L164 46M156 50L172 44" />
            <circle cx="179" cy="68" r="6" />
            <path d="M66 90C64 82 70 79 78 79H108C116 79 117 90 110 90Z" />

            {/* The food box. */}
            <path d="M30 82V92M56 82V90" />
            <rect x="18" y="34" width="50" height="48" rx="6" fill="var(--primary)" stroke="var(--primary)" />
            <path d="M18 48H68" stroke="var(--background)" />
            <text
                x="43"
                y="73"
                textAnchor="middle"
                fontSize="19"
                fill="var(--background)"
                stroke="none"
                className="font-display"
            >
                CL
            </text>

            {/* The rider: back, leg, shoe, arm and helmet. */}
            <path d="M80 80C76 60 82 42 98 38C110 36 118 44 116 54L110 78Z" />
            <path d="M84 80C84 70 94 66 104 68L134 72C142 74 144 80 142 86L136 108H124L128 88L104 88C92 88 84 86 84 80Z" />
            <path d="M123 108H138C146 108 148 112 148 116H123Z" />
            <path d="M98 46C104 42 110 46 112 52L124 62L156 46C160 46 162 52 158 54L126 72C122 74 118 72 116 70L100 56C96 52 96 48 98 46Z" />
            <g transform="translate(1 7)">
                <path d="M94 26C92 10 104 2 116 4C128 6 134 16 130 30C120 36 104 36 94 26Z" fill="var(--primary)" stroke="var(--primary)" />
                <path d="M114 14H130C132 20 132 24 130 28H118C112 26 111 18 114 14Z" stroke="var(--primary)" />
            </g>
        </svg>
    )
}
