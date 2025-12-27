
import React from 'react';

export default function ListingCard({ listing, user, onUpdate }) {
    // Logic to hide content: If it has a price (>0), is NOT user's own listing, and user is NOT admin
    const isPaidContent = listing.price > 0;
    const isOwner = user?.id === listing.user_id;
    const isAdmin = user?.role === 'admin';
    const shouldBlur = isPaidContent && !isOwner && !isAdmin;

    const handleOwnerDelete = async () => {
        if (!window.confirm('Bu ilanı silmek istediğinize emin misiniz?')) return;

        try {
            const response = await fetch(`/api/listings/${listing.id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id })
            });

            if (response.ok) {
                if (onUpdate) onUpdate();
            } else {
                alert('Silme işlemi başarısız.');
            }
        } catch (error) {
            console.error('Delete failed', error);
        }
    };

    const handlePriceUpdate = async () => {
        const newPrice = window.prompt("Yeni fiyatı giriniz:", listing.price);
        if (newPrice === null) return; // Cancelled

        try {
            const response = await fetch(`/api/listings/${listing.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id, price: newPrice })
            });

            if (response.ok) {
                if (onUpdate) onUpdate();
            } else {
                alert('Güncelleme başarısız.');
            }
        } catch (error) {
            console.error('Update failed', error);
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col h-full group overflow-hidden">
            {/* Image Container */}
            <div className="h-56 overflow-hidden bg-gray-100 relative">
                {listing.image_url ? (
                    <>
                        <img
                            src={`${listing.image_url}`}
                            alt={listing.title}
                            className={`w-full h-full object-cover transition-transform duration-500 ${shouldBlur ? 'blur-md scale-110' : 'group-hover:scale-110'}`}
                        />
                        {shouldBlur && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
                                <div className="bg-white/90 px-4 py-2 rounded-lg shadow-lg flex flex-col items-center">
                                    <span className="text-2xl mb-1">🔒</span>
                                    <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">ÜCRETLİ İÇERİK</span>
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 bg-gradient-to-br from-indigo-50 to-purple-50">
                        <span className="text-5xl opacity-50">📚</span>
                    </div>
                )}

                {/* Badges */}
                <div className="absolute top-3 right-3 flex flex-col gap-2">
                    <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-sm ${listing.type === 'book'
                        ? 'bg-blue-500/90 text-white'
                        : 'bg-purple-500/90 text-white'
                        }`}>
                        {listing.type === 'book' ? 'Kitap' : 'Ders Notu'}
                    </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <p className="text-white text-xs font-medium truncate"> Ders: {listing.course_name}</p>
                </div>
            </div>

            {/* Content */}
            <div className="p-5 flex flex-col flex-grow">
                <div className="mb-3">
                    <div className="flex flex-col gap-2 mb-2">
                        <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                            {listing.department}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 p-1.5 rounded-lg w-fit">
                            <span>👤</span>
                            <span className="truncate max-w-[180px]" title={listing.contact_email}>{listing.contact_email}</span>
                        </div>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-indigo-600 transition-colors line-clamp-2" title={listing.title}>
                        {listing.title}
                    </h3>
                </div>

                <p className="text-gray-500 text-sm mb-4 line-clamp-3 leading-relaxed flex-grow">
                    {listing.description}
                </p>

                {/* Footer */}
                <div className="mt-auto pt-4 border-t border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="block text-xs text-gray-400 font-medium">Fiyat</span>
                            <span className="text-lg font-bold text-gray-900">
                                {listing.price > 0 ? `${listing.price} ₺` : 'Ücretsiz'}
                            </span>
                        </div>

                        {!isOwner && (
                            <button
                                onClick={() => alert(`📧 İletişim Adresi: ${listing.contact_email}`)}
                                className="inline-flex items-center px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition shadow-lg shadow-gray-200 transform active:scale-95"
                            >
                                💬 İletişim
                            </button>
                        )}
                    </div>

                    {isOwner && (
                        <div className="flex gap-2 pt-2 border-t border-gray-50">
                            <button
                                onClick={handlePriceUpdate}
                                className="flex-1 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition"
                            >
                                ✏️ Fiyatı Değiştir
                            </button>
                            <button
                                onClick={handleOwnerDelete}
                                className="flex-1 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition"
                            >
                                🗑️ İlanı Sil
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

