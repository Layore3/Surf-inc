import { getSpots, type Spot } from './spots'
import SpotCard from "./SpotCard";
import { useEffect, useState } from "react";

export default function SpotCardList() {
    const [spots, setSpots] = useState<Spot[]>([]);
      
    useEffect(() => {
        getSpots().then(setSpots);
    }, []);

    return (
        <div className='flex bg-white/85 m-10 w-48/100 self-center rounded-xl'>
            {
                spots.map(spot => SpotCard(spot.slug, spot.name, spot.region))
            }
        </div>
    )
}