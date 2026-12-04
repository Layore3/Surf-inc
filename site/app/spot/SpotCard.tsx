import Image from "next/image";
import './spotcard.css';
import Link from "next/link";

export default function SpotCard(
    id: string,
    nom: string,
    region: string,
    image?: string
) {

    return (
        <Link href={`/spot/${id}`} key={id}>
            <div className="spot-card text-center p-5 min-w-fit max-w-fit ml-2 mr-2 mt-3 mb-3 rounded-sm">
                <Image
                    src={image??"/globe.svg"}
                    alt={`${nom}, ${region}`}
                    width={100}
                    height={100}
                    className="mb-2"
                />
                <p>{nom}</p>
                <p>{region}</p>
            </div>
        </Link>
    );
}