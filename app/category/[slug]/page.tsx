import Link from "next/link";

const products = [
    { id: 1, name: "Blue Dress", image: "/p1.png" },
    { id: 2, name: "Red Dress", image: "/p2.png" },
    { id: 3, name: "Green Dress", image: "/p3.png" },
];

export default function CategoryPage() {
    return (
        <div className="px-10 py-10">
            <h1 className="text-3xl mb-6">ETHNIC FROCK</h1>

            <div className="grid grid-cols-4 gap-6">
                {products.map((product) => (
                    <Link href={`/product/${product.id}`} key={product.id}>
                        <div className="cursor-pointer group">
                            <img
                                src={product.image}
                                className="w-full h-[300px] object-cover"
                            />
                            <p className="mt-2 group-hover:underline">
                                {product.name}
                            </p>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}