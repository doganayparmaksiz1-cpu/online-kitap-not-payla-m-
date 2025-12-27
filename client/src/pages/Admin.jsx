import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ListingCard from '../components/ListingCard';

export default function Admin({ user }) {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('listings'); // listings or users
    const [users, setUsers] = useState([]);

    useEffect(() => {
        if (activeTab === 'listings') {
            fetchListings();
        } else {
            fetchUsers();
        }
    }, [activeTab]);

    const fetchListings = async () => {
        setLoading(true); // Set loading true when fetching listings
        try {
            const response = await fetch('/api/listings');
            const data = await response.json();
            setListings(data.listings || []);
        } catch (error) {
            console.error('Failed to fetch listings', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/users');
            const data = await response.json();
            setUsers(data.users || []);
        } catch (error) {
            console.error('Failed to fetch users', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleVerification = async (userId, currentStatus) => {
        try {
            const response = await fetch(`/api/users/${userId}/verify`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_verified: currentStatus ? 0 : 1 })
            });
            if (response.ok) {
                setUsers(users.map(u => u.id === userId ? { ...u, is_verified: !currentStatus } : u));
            }
        } catch (error) {
            console.error('Failed to update verification', error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Bu ilanı silmek istediğinize emin misiniz?')) return;

        try {
            const response = await fetch(`/api/listings/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ userId: user.id })
            });

            if (response.ok) {
                setListings(listings.filter(item => item.id !== id));
            } else {
                alert('Silme işlemi başarısız.');
            }
        } catch (error) {
            console.error('Delete failed', error);
        }
    };

    // State to track approved listings (local simulation)
    const [approvedListings, setApprovedListings] = useState(() => {
        const saved = localStorage.getItem('approvedListings');
        return saved ? JSON.parse(saved) : [];
    });

    const handleApprove = (id) => {
        const newApproved = [...approvedListings, id];
        setApprovedListings(newApproved);
        localStorage.setItem('approvedListings', JSON.stringify(newApproved));
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Bu kullanıcıyı ve tüm ilanlarını silmek istediğinize emin misiniz?')) return;

        try {
            const response = await fetch(`/api/users/${userId}`, {
                method: 'DELETE',
            });
            if (response.ok) {
                setUsers(users.filter(u => u.id !== userId));
            } else {
                alert('Silme işlemi başarısız.');
            }
        } catch (error) {
            console.error('Failed to delete user', error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6 sm:p-8 font-sans">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">🛡️ Yönetici Paneli</h1>
                        <p className="text-gray-500 mt-1">Platformdaki tüm ilanları ve kullanıcıları buradan yönetebilirsin.</p>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
                            <button
                                onClick={() => setActiveTab('listings')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'listings' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                İlanlar
                            </button>
                            <button
                                onClick={() => setActiveTab('users')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'users' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Kullanıcılar
                            </button>
                        </div>
                        <button
                            onClick={() => navigate('/')}
                            className="px-5 py-2.5 bg-white border border-gray-300 shadow-sm rounded-lg hover:bg-gray-50 text-gray-700 font-medium transition flex items-center gap-2"
                        >
                            ← Siteye Dön
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
                        <p className="text-gray-500">Yükleniyor...</p>
                    </div>
                ) : activeTab === 'listings' ? (
                    // Listings View
                    listings.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200 shadow-sm">
                            <span className="text-4xl block mb-4">✨</span>
                            <p className="text-xl font-medium text-gray-900">Şu an incelenecek ilan yok.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {listings.map((listing) => (
                                <div key={listing.id} className="relative group bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                                    <div className="relative">
                                        <div className="h-48 overflow-hidden bg-gray-100">
                                            {listing.image_url ? (
                                                <img src={`${listing.image_url}`} className="w-full h-full object-cover" alt="" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-gray-50 text-3xl">📚</div>
                                            )}
                                        </div>
                                        <div className="absolute top-2 right-2 px-2 py-1 bg-white/90 rounded text-xs font-bold shadow-sm">
                                            {listing.type === 'book' ? 'Kitap' : 'Ders Notu'}
                                        </div>
                                    </div>

                                    <div className="p-4 flex flex-col flex-grow">
                                        <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{listing.title}</h3>
                                        <p className="text-xs text-gray-500 mb-2">👤 {listing.contact_email}</p>
                                        <p className="text-xs text-gray-600 line-clamp-2 mb-4 bg-gray-50 p-2 rounded flex-grow">
                                            {listing.description || 'Açıklama yok.'}
                                        </p>

                                        <div className="mt-auto">
                                            {approvedListings.includes(listing.id) ? (
                                                <div className="w-full py-2 bg-green-50 text-green-700 font-bold rounded-lg border border-green-200 text-center flex items-center justify-center gap-2">
                                                    ✅ Onaylandı
                                                </div>
                                            ) : (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleDelete(listing.id)}
                                                        className="flex-1 px-3 py-2 bg-red-100 text-red-700 font-bold rounded-lg hover:bg-red-200 transition text-sm flex items-center justify-center gap-2"
                                                    >
                                                        🗑️ Sil
                                                    </button>
                                                    <button
                                                        className="flex-1 px-3 py-2 bg-green-100 text-green-700 font-bold rounded-lg hover:bg-green-200 transition text-sm flex items-center justify-center gap-2"
                                                        onClick={() => handleApprove(listing.id)}
                                                    >
                                                        ✅ Onayla
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    // Users View
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">E-posta</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Üniversite / Bölüm</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durum</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">İşlem</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {users.map((u) => (
                                    <tr key={u.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{u.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="font-medium text-gray-900">{u.university || '-'}</div>
                                            <div className="text-gray-500">{u.department || '-'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`}>
                                                {u.role === 'admin' ? 'Yönetici' : 'Öğrenci'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {u.is_verified ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                    Onaylı
                                                </span>
                                            ) : (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                                    İnceleme Bekliyor
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            {u.role !== 'admin' && (
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => toggleVerification(u.id, u.is_verified)}
                                                        className={`font-bold ${u.is_verified ? 'text-indigo-600 hover:text-indigo-900' : 'text-green-600 hover:text-green-900'}`}
                                                    >
                                                        {u.is_verified ? 'Yetkiyi Kaldır' : 'Yetki Ver'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteUser(u.id)}
                                                        className="text-red-500 hover:text-red-700 font-bold"
                                                    >
                                                        Sil
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
