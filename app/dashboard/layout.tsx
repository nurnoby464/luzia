import Sidebar from "./Sidebar";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gray-100">
            <Sidebar />
            {/* Main content area with margin left for desktop */}
            <div className="lg:ml-72 min-h-screen">
                <div className="">
                    {children}
                </div>
            </div>
        </div>
    );
}