"use client";
import { useState } from "react";
import { getSpot, type Spot } from "../spots";
import { SurfSpot } from "./SurfSpot";

export default function SpotPage({
    params
}: {
    params: Promise<{id: string}>
}) {
    const [spot, setSpot] = useState<Spot|null>(null);
    
    if(spot == null)
        params.then(p => getSpot(p.id).then(setSpot));

    return (
        <>
            <SurfSpot
                name={spot == null ? "" : spot.name}
                region={spot == null ? "" : spot.region}
            />
        </>
    );
}