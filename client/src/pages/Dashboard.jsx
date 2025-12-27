import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ListingCard from '../components/ListingCard';

export default function Dashboard({ user, setUser }) {
    const [listings, setListings] = useState([]);
    const [filterType, setFilterType] = useState('all');
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchListings();
    }, [filterType, search]);

    const fetchListings = async () => {
        let url = `/api/listings?type=${filterType}`;
        if (search) {
            url += `&search=${encodeURIComponent(search)}`;
        }

        try {
            const res = await fetch(url);
            const data = await res.json();
            setListings(data.listings || []);
        } catch (err) {
            console.error(err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            {/* Navbar - Premium Look */}
            <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-200">
                                🎓
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900 tracking-tight">KampüsPazar</h1>
                                <p className="text-xs text-indigo-500 font-medium -mt-1 hidden sm:block">Öğrenci Paylaşım Ağı</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {user?.role === 'admin' && (
                                <button
                                    onClick={() => navigate('/admin')}
                                    className="text-sm font-medium text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 hover:bg-amber-100 transition"
                                >
                                    🔐 Yönetici Paneli
                                </button>
                            )}

                            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                                <div className="text-right hidden sm:block">
                                    <div className="text-sm font-semibold text-gray-900">{user?.email.split('@')[0]}</div>
                                    <div className="text-xs text-gray-500">{user?.email.split('@')[1]}</div>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors group relative"
                                    title="Çıkış Yap"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    <span className="absolute top-10 right-0 w-max px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity">Çıkış Yap</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section - Eye Catching */}
            <div className="bg-indigo-600 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=2938&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10 text-center">
                    <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 drop-shadow-sm">
                        Kitaplarını Paylaş, Geleceğe Dokun.
                    </h2>
                    <p className="max-w-2xl mx-auto text-xl text-indigo-100 mb-8">
                        Kullanmadığın ders notlarını ve kitaplarını diğer öğrencilerle paylaş, hem sen kazan hem onlar kazansın.
                    </p>
                    <button
                        onClick={() => navigate('/create-listing')}
                        className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-full shadow-xl text-indigo-700 bg-white hover:bg-gray-50 transition transform hover:-translate-y-1"
                    >
                        <span className="mr-2">✨</span> Hemen İlan Ver
                    </button>
                </div>
            </div>

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full -mt-8 relative z-20">

                {/* Modern Filter Bar */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-2 flex flex-col md:flex-row gap-4 justify-between items-center mb-10">
                    <div className="flex gap-1 bg-gray-100/50 p-1 rounded-lg">
                        {['all', 'book', 'note'].map((type) => (
                            <button
                                key={type}
                                onClick={() => setFilterType(type)}
                                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${filterType === type
                                    ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-gray-200'
                                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
                                    }`}
                            >
                                {type === 'all' ? 'Tümü' : type === 'book' ? '📚 Kitaplar' : '📝 Notlar'}
                            </button>
                        ))}
                    </div>

                    <div className="w-full md:w-1/3 relative group">
                        <input
                            type="text"
                            placeholder="Ders, kitap veya bölüm ara..."
                            className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-transparent group-hover:bg-white group-hover:border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:outline-none transition-all"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>

                {/* Listings Grid */}
                {listings.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
                        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
                            🔍
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Henüz ilan bulunamadı</h3>
                        <p className="text-gray-500 mb-6 max-w-sm mx-auto">Aradığın kriterlere uygun ilan yok veya sistemde henüz hiç ilan paylaşılmamış.</p>
                        <button
                            onClick={() => setFilterType('all')}
                            className="text-indigo-600 font-medium hover:text-indigo-700 hover:underline"
                        >
                            Tüm ilanları göster
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {listings.map((listing) => (
                            <ListingCard key={listing.id} listing={listing} user={user} onUpdate={fetchListings} />
                        ))}
                    </div>
                )}

            </main>

            <footer className="bg-white border-t border-gray-100 py-8 text-center text-gray-400 text-sm">
                <p>&copy; 2025 Öğrenci Platformu. Öğrenciler tarafından, öğrenciler için.</p>
            </footer>
        </div>
    );
}
