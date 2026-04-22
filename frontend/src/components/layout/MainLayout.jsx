import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import MobileBottomNav from './MobileBottomNav'

export default function MainLayout() {
    return (
        <div className="flex flex-col min-h-screen bg-bg-base">
            <Navbar />
            <main className="flex-grow pt-24 pb-28 md:pb-12 overflow-x-hidden relative">
                <Outlet />
            </main>

            <Footer />
            <MobileBottomNav />
        </div>
    )
}
