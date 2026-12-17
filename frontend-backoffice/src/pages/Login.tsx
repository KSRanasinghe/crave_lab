import { useState, type SubmitEvent } from "react"
import { useNavigate } from "react-router"
import { Eye, EyeOff, Loader2, Moon, Sun, UtensilsCrossed } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/context/auth-context"
import { useTheme } from "@/components/theme-provider"
import { isAxiosError } from "axios"

export default function Login() {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const { login } = useAuth()
    const { theme, setTheme } = useTheme()
    const navigate = useNavigate()

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        setError(null)
        setIsSubmitting(true)
        try {
            await login(username, password)
            navigate("/", { replace: true })
        } catch (err) {
            const message = isAxiosError(err) ? err.response?.data?.message : null
            setError(message ?? "Something went wrong. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    function toggleTheme() {
        setTheme(theme === "dark" ? "light" : "dark")
    }

    return (
        <div className="grid min-h-screen lg:grid-cols-2">
            {/* Brand panel - hidden on small screens, shown from lg breakpoint up */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
                <div
                    className="pointer-events-none absolute inset-0 opacity-40"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle at 20% 20%, color-mix(in oklch, var(--primary-foreground) 25%, transparent), transparent 40%), radial-gradient(circle at 80% 70%, color-mix(in oklch, var(--primary-foreground) 20%, transparent), transparent 45%)",
                    }}
                />
                <div className="relative flex items-center gap-2 text-lg font-semibold">
                    <UtensilsCrossed className="size-6" />
                    Crave Lab
                </div>
                <div className="relative space-y-3">
                    <h1 className="text-3xl font-semibold text-balance">Run the floor, the kitchen, and the books - all from one place.</h1>
                    <p className="text-primary-foreground/80 max-w-md text-sm text-pretty">
                        The Crave Lab back office keeps Cashier, Kitchen and Super Admin in sync, in real time.
                    </p>
                </div>
            </div>

            {/* Form panel */}
            <div className="flex items-center justify-center p-6 sm:p-10">
                <div className="w-full max-w-sm space-y-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-semibold lg:hidden">
                            <UtensilsCrossed className="size-5" />
                            Crave Lab
                        </div>
                        <div className="flex-1" />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Toggle theme"
                            onClick={toggleTheme}
                        >
                            <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                            <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                        </Button>
                    </div>

                    <div className="space-y-1.5">
                        <h2 className="text-2xl font-semibold tracking-tight">Staff sign in</h2>
                        <p className="text-muted-foreground text-sm">Enter your username and password to continue.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        {error && (
                            <Alert variant="destructive">
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                autoComplete="username"
                                autoFocus
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                disabled={isSubmitting}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={isSubmitting}
                                    required
                                    className="pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex w-10 items-center justify-center"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </button>
                            </div>
                        </div>

                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                            Sign in
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    )
}
