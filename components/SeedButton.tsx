"use client"

import { Button } from "@/components/ui/button"
import { useState } from "react"
import { useRouter } from "next/navigation"

/** Dev helper: calls POST /api/subjects { action: 'seed' } and refreshes the page to show the new data. */
export function SeedButton() {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSeed = async () => {
        setLoading(true);
        try {
            await fetch('/api/subjects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'seed' })
            });
            router.refresh();
        } catch (e) {
            console.error(e);
            alert("Failed to seed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button onClick={handleSeed} disabled={loading} variant="default">
            {loading ? "Seeding..." : "Seed Initial Data"}
        </Button>
    )
}
