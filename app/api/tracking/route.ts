import { NextResponse } from 'next/server';

/**
 * POST /api/tracking
 * Receives xAPI-style video events from VideoPlayer
 * ({ subjectId, verb, time, timestamp }). Currently only logs them;
 * persistence (LRS or database) is not implemented yet.
 */
export async function POST(req: Request) {
    try {
        const body = await req.json();
        // In a real app, this would write to an xAPI LRS or database
        console.log("xAPI Tracking:", body);

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: 'Tracking failed' }, { status: 500 });
    }
}
