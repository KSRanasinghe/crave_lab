import { useEffect, useRef, useState } from "react"
import { isAxiosError } from "axios"
import toast from "react-hot-toast"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { api } from "@/lib/api"
import type { ActivityLogPage } from "@/types/activity-log"
import LoadError from "@/components/LoadError"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const PAGE_SIZE = 20

function errorMessage(err: unknown, fallback: string) {
    return (isAxiosError(err) ? err.response?.data?.message : null) ?? fallback
}

export default function ActivityLog() {
    const [page, setPage] = useState(0)
    const [data, setData] = useState<ActivityLogPage | null>(null)
    const [loadFailed, setLoadFailed] = useState(false)
    const [retryKey, setRetryKey] = useState(0)
    // Lets a response that's no longer for the current page be ignored, so
    // clicking Next/Previous again before a slow request resolves can't let
    // a stale response overwrite newer data.
    const requestedPage = useRef(page)

    useEffect(() => {
        requestedPage.current = page
        api
            .get<ActivityLogPage>("/api/backoffice/activity-log", { params: { page, size: PAGE_SIZE } })
            .then((res) => {
                if (requestedPage.current === page) setData(res.data)
            })
            .catch((err) => {
                setLoadFailed(true)
                toast.error(errorMessage(err, "Failed to load the activity log."))
            })
    }, [page, retryKey])

    function retryLoad() {
        setLoadFailed(false)
        setRetryKey((k) => k + 1)
    }

    const isLoading = data === null || data.page !== page

    if (data === null && loadFailed) {
        return (
            <div className="space-y-6">
                <h1 className="text-2xl font-semibold">Activity Log</h1>
                <LoadError message="Couldn't load the activity log." onRetry={retryLoad} />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Activity Log</h1>
                <p className="text-muted-foreground mt-1">Who did what, and when - most recent first.</p>
            </div>

            <div className="rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead className="text-right">When</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data === null &&
                            Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell colSpan={3}>
                                        <Skeleton className="h-5 w-full" />
                                    </TableCell>
                                </TableRow>
                            ))}

                        {data?.entries.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={3} className="text-muted-foreground text-center">
                                    No activity yet.
                                </TableCell>
                            </TableRow>
                        )}

                        {data?.entries.map((entry, i) => (
                            <TableRow key={i}>
                                <TableCell className="font-medium">{entry.username}</TableCell>
                                <TableCell>{entry.action}</TableCell>
                                <TableCell className="text-muted-foreground text-right">
                                    {new Date(entry.createdAt).toLocaleString()}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {data !== null && data.totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-muted-foreground text-sm">
                        Page {page + 1} of {data.totalPages} ({data.totalElements} total)
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page === 0 || isLoading}
                            onClick={() => setPage((p) => p - 1)}
                        >
                            <ChevronLeft className="size-4" />
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page + 1 >= data.totalPages || isLoading}
                            onClick={() => setPage((p) => p + 1)}
                        >
                            Next
                            <ChevronRight className="size-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}
