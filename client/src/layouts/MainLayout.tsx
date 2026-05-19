import { Outlet } from "react-router-dom";
import { Link } from "react-router-dom";

export default function MainLayout() {
    return (
        <div className="flex min-h-screen bg-gray-100">
            <aside className="w-64 bg-black text-white p-5 min-h-screen">
  <h1 className="text-2xl font-bold mb-10">
    Pricing Engine
  </h1>

  <div className="flex flex-col gap-4">
    <Link to="/">Dashboard</Link>

    <Link to="/simulator">
      Simulator
    </Link>
    <Link to ="/rules">Rule Builder</Link>
  </div>
</aside>
            <main className="flex-1 p-6">
                <Outlet />
            </main>
        </div>
    );
}