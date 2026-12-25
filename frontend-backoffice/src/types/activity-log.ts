// Mirrors backend/.../dto/ActivityLogResDto.java
export type ActivityLogEntry = {
    username: string
    action: string
    createdAt: string
}

// Mirrors backend/.../dto/ActivityLogPageResDto.java
export type ActivityLogPage = {
    entries: ActivityLogEntry[]
    page: number
    totalPages: number
    totalElements: number
}
