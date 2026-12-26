import type { ReactNode } from "react"

// The same colour as the section behind the drawing, so it hides the lines behind each part.
const DARK = "var(--background)"
const ORANGE = "var(--primary)"

// A sleeve: a thick white line with a dark line on top, so only the edges show.
function Arm({ d }: { d: string }) {
    return (
        <>
            <path d={d} fill="none" strokeWidth="19" />
            <path d={d} fill="none" stroke={DARK} strokeWidth="15" />
        </>
    )
}

type ChefProps = { x: number; y: number; hat: ReactNode; face?: ReactNode; hair?: ReactNode; children: ReactNode }

// The parts all chefs share. The arms are the children, so each chef can do something different.
function Chef({ x, y, hat, face, hair, children }: ChefProps) {
    const counter = 268 - y

    return (
        <g transform={`translate(${x} ${y})`}>
            {hair}
            {/* Jacket, its front edge and the buttons. */}
            <path d={`M-9 30C-14 38 -38 37 -44 52C-49 66 -46 90 -46 ${counter}H46C46 90 49 66 44 52C38 37 14 38 9 30Z`} />
            <path d={`M-9 40C4 50 14 64 15 80V${counter}`} fill="none" />
            {[66, 88, 110].map((buttonY) => (
                <circle key={buttonY} cx="4" cy={buttonY} r="2" />
            ))}
            {/* Neck and scarf. */}
            <path d="M-8 20V34H8V20" />
            <path d="M-13 31C-5 38 5 38 13 31L15 38C6 46 -6 46 -15 38ZM-2 43L-9 55L0 52L7 56L3 43Z" fill={ORANGE} stroke={ORANGE} />
            {/* Ears, head, eyes and nose. */}
            <path d="M-18 -2C-25 -5 -25 9 -17 8M18 -2C25 -5 25 9 17 8" />
            <path d="M-18 -14V3C-18 17 -9 26 0 26C9 26 18 17 18 3V-14Z" />
            <path d="M-7 0V1M7 0V1" strokeWidth="3.4" />
            <path d="M0 2L-2 8H1" fill="none" />
            {face ?? <path d="M-6 14C-3 18 3 18 6 14" fill="none" />}
            {hat}
            {children}
        </g>
    )
}

// Four chefs at work: one tosses, one judges, one tastes and one runs the experiment.
export default function ChefTeam({ className }: { className?: string }) {
    return (
        <svg
            viewBox="6 34 578 262"
            fill={DARK}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            role="img"
            aria-label="Drawing of four Crave Lab chefs cooking, tasting and testing a new dish"
            className={className}
        >
            {/* Crossed arms and a moustache, with a tall hat. */}
            <Chef
                x={262}
                y={122}
                face={<path d="M0 12C-4 9 -10 10 -13 15C-8 17 -3 17 0 14C3 17 8 17 13 15C10 10 4 9 0 12Z" fill="currentColor" />}
                hat={
                    <>
                        <path d="M-18 -22L-24 -64C-14 -74 14 -74 24 -64L18 -22Z" />
                        <path d="M-9 -26L-11 -56M0 -26V-58M9 -26L11 -56" fill="none" />
                        <path d="M-20 -24H20V-11H-20Z" />
                    </>
                }
            >
                <Arm d="M38 57C48 76 46 94 32 95L-14 86" />
                <circle cx="-22" cy="84" r="8" />
                <Arm d="M-38 57C-48 76 -46 96 -32 97L16 84" />
                <path d="M22 76C32 72 36 80 32 86C28 91 22 91 19 89" />
            </Chef>

            {/* Tasting from a spoon, with a hair bun and an orange cap. */}
            <Chef
                x={362}
                y={128}
                hair={
                    <>
                        <circle cx="21" cy="-20" r="10" />
                        <path d="M-19 -12C-25 4 -23 16 -18 22H18C23 16 25 4 19 -12Z" fill="currentColor" />
                    </>
                }
                face={<ellipse cx="2" cy="15" rx="3.5" ry="3" />}
                hat={<path d="M-20 -11C-21 -38 21 -38 20 -11Z" fill={ORANGE} stroke={ORANGE} />}
            >
                <path d="M-24 78H16C15 94 6 100 -4 100C-14 100 -23 94 -24 78Z" />
                <path d="M-18 73C-16 68 -20 66 -17 61M-4 73C-2 68 -6 66 -3 61" fill="none" stroke={ORANGE} />
                <Arm d="M-38 57C-50 80 -46 100 -26 98" />
                <circle cx="-17" cy="96" r="7.5" />
                <path d="M34 42L9 18" strokeWidth="3" />
                <ellipse cx="7" cy="16" rx="6" ry="4" transform="rotate(42 7 16)" />
                <Arm d="M38 57C58 78 58 88 48 76L36 52" />
                <circle cx="33" cy="42" r="8" />
            </Chef>

            {/* Tossing the wok, with a round chef hat. */}
            <Chef
                x={162}
                y={140}
                hat={
                    <>
                        <path d="M-19 -22C-36 -26 -36 -52 -16 -51C-12 -66 13 -66 16 -51C36 -52 36 -26 19 -22Z" />
                        <path d="M-7 -28V-36M7 -28V-36" fill="none" />
                        <path d="M-20 -24H20V-11H-20Z" />
                    </>
                }
            >
                <Arm d="M38 57C48 76 48 92 40 106" />
                <circle cx="38" cy="112" r="8" />
                <path d="M-64 84L-86 77" strokeWidth="6" />
                <path d="M-146 68C-142 94 -88 98 -82 74Z" />
                <ellipse cx="-114" cy="71" rx="32" ry="7" transform="rotate(5 -114 71)" />
                <Arm d="M-38 57C-46 72 -50 92 -44 96C-50 98 -56 92 -60 88" />
                <circle cx="-66" cy="84" r="8" />
                {/* The food in the air. */}
                <g stroke={ORANGE}>
                    <path d="M-134 50C-140 30 -122 12 -104 18" fill="none" strokeDasharray="1 7" />
                    <path d="M-112 46C-104 40 -96 44 -94 52C-102 50 -108 52 -112 46Z" fill={ORANGE} />
                    <path d="M-104 22C-96 14 -86 18 -84 28C-90 24 -96 28 -104 22Z" />
                    <circle cx="-122" cy="34" r="5" />
                    <circle cx="-90" cy="4" r="4" fill={ORANGE} />
                    <path d="M-128 8L-118 0M-106 -4L-108 -14" />
                </g>
            </Chef>

            {/* Holding up a lab flask with sauce, with a beard and a bandana. */}
            <Chef
                x={462}
                y={138}
                face={
                    <>
                        <path d="M-18 4C-16 13 -11 13 -8 11C-4 9 4 9 8 11C11 13 16 13 18 4C19 22 10 32 0 32C-10 32 -19 22 -18 4Z" fill="currentColor" />
                        <path d="M-5 17C-2 20 2 20 5 17" fill="none" stroke={DARK} />
                    </>
                }
                hat={
                    <>
                        <path d="M-19 -14L-32 -8L-27 -17L-34 -22L-19 -20" />
                        <path d="M-20 -10C-22 -36 22 -36 20 -10C8 -16 -8 -16 -20 -10Z" />
                    </>
                }
            >
                <Arm d="M-38 57C-48 76 -48 92 -40 108" />
                <circle cx="-38" cy="114" r="8" />
                <path d="M59 -20V-4L44 26C41 33 45 37 51 37H85C91 37 95 33 92 26L77 -4V-20Z" />
                <path d="M51 13C58 9 66 17 85 12L92 26C95 33 91 37 85 37H51C45 37 41 33 44 26Z" fill={ORANGE} stroke={ORANGE} />
                <path d="M55 -20H81" strokeWidth="4" />
                <g stroke={ORANGE}>
                    <circle cx="66" cy="-34" r="4" />
                    <circle cx="76" cy="-47" r="3" />
                    <circle cx="64" cy="-58" r="2" />
                </g>
                <Arm d="M38 57C48 82 70 84 70 56" />
                <path d="M58 46C56 36 62 33 66 37H78C82 40 82 48 76 51C70 54 61 53 58 46Z" />
            </Chef>

            {/* The burner under the wok and the food on the counter. */}
            <path d="M34 262C28 252 38 250 36 240C44 246 42 252 46 254C48 248 54 246 52 238C62 246 66 254 60 262Z" fill={ORANGE} stroke={ORANGE} />
            <path d="M300 262C296 248 306 242 313 247C320 242 330 248 326 262Z" />
            <path d="M313 247C312 242 314 239 318 237" fill="none" />
            <path d="M530 262V246C530 242 554 242 554 246V262ZM532 242C532 234 552 234 552 242Z" />

            {/* The counter. */}
            <path d="M12 262H578V274H12Z" />
            <path d="M30 274V292M560 274V292" />
        </svg>
    )
}
