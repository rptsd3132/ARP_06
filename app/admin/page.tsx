"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

/**
 * Admin page (client component). Prototype only: the admin check, CSV import
 * and the stats below are mocked/hard-coded and not backed by real data or auth.
 */
export default function AdminDashboard() {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [isAdmin, setIsAdmin] = useState(true); // Mock admin check; replace with a real role check (and enforce it server-side)
    const [uploading, setUploading] = useState(false);

    const handleBulkImport = async (e: React.FormEvent) => {
        e.preventDefault();
        setUploading(true);
        // Simulated import: waits 2s; the selected CSV file is never read or uploaded
        await new Promise(r => setTimeout(r, 2000));
        setUploading(false);
        alert("Bulk import completed (Simulated)");
    };

    if (!isAdmin) {
        return <div className="p-12 text-center text-red-500">Access Denied</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-12 dark:bg-slate-950">
            <h1 className="mb-8 text-3xl font-bold">Admin Governance (&quot;God&apos;s Eye View&quot;)</h1>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Bulk Import</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleBulkImport} className="space-y-4">
                            <div className="grid w-full max-w-sm items-center gap-1.5">
                                <Label htmlFor="csv">Upload Users/Subjects CSV</Label>
                                <Input id="csv" type="file" accept=".csv" />
                            </div>
                            <Button disabled={uploading}>
                                {uploading ? "Importing..." : "Run Import"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Global Stats</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <span>Total Users</span>
                                <span className="font-bold">1,234</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Active Sessions</span>
                                <span className="font-bold text-green-500">56</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Completion Rate</span>
                                <span className="font-bold">128%</span>{/* placeholder value (a completion rate above 100% is not valid) */}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
