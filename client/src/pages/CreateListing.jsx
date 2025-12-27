import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CreateListing({ user }) {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        type: 'book',
        description: '',
        price: '',
        contact_email: user?.email || '',
        department: '',
        course_name: ''
    });
    const [image, setImage] = useState(null);

    // Initial check and redirect
    useEffect(() => {
        if (!user) {
            // Check if user is in localStorage (fallback if prop is delayed)
            const stored = localStorage.getItem('user');
            if (!stored) {
                navigate('/auth');
            }
        } else {
            // Update email if user loads
            setFormData(prev => ({ ...prev, contact_email: user.email }));
        }
    }, [user, navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Double check verification on submit
        if (user && user.role !== 'admin' && Number(user.is_verified) !== 1) {
            setError('İlan paylaşmak için hesabınızın yönetici tarafından onaylanması gerekmektedir.');
            setLoading(false);
            return;
        }

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => data.append(key, formData[key]));
            if (image) {
                data.append('image', image);
            }
            if (user) {
                data.append('user_id', user.id);
            }

            const response = await fetch('/api/listings', {
                method: 'POST',
                body: data,
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'İlan oluşturulamadı.');
            }

            navigate('/');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // If user is not yet loaded, show loading instead of null (black screen)
    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-gray-500">Yükleniyor...</div>
            </div>
        );
    }

    // Verification check - Block rendering if not verified
    // Use Number() to safely handle string/number mismatch from DB
    if (user.role !== 'admin' && Number(user.is_verified) !== 1) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                    <div className="text-6xl mb-4">⏳</div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Hesabınız İnceleniyor</h2>
                    <p className="text-gray-500 mb-6">
                        Güvenlik gereği, yeni kayıt olan üniversite öğrencilerinin hesapları yönetici onayından geçmektedir.
                        <br /><br />
                        Üniversite ve bölüm bilgileriniz doğrulandığında ilan paylaşabileceksiniz.
                    </p>
                    <button
                        onClick={() => navigate('/')}
                        className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition"
                    >
                        Ana Sayfaya Dön
                    </button>
                    <div className="mt-4 text-sm text-gray-400">
                        Durum: {user.is_verified ? 'Onaylı' : 'Beklemede'}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-2xl mx-auto">
                <button
                    onClick={() => navigate('/')}
                    className="mb-6 flex items-center text-gray-500 hover:text-indigo-600 transition font-medium"
                >
                    <span className="mr-2">←</span> Ana Sayfaya Dön
                </button>

                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-white/50 backdrop-blur-sm">
                    <div className="px-8 py-6 bg-indigo-600">
                        <h1 className="text-2xl font-bold text-white">Yeni İlan Oluştur</h1>
                        <p className="text-indigo-100 mt-1">Kitap veya notlarını diğer öğrencilerle paylaş.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 space-y-6">
                        {error && (
                            <div className="p-4 bg-red-50 text-red-700 rounded-lg">
                                {error}
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Başlık</label>
                                <input
                                    type="text"
                                    name="title"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white text-gray-900 placeholder-gray-400"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Örn: Algoritmalara Giriş"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tür</label>
                                <select
                                    name="type"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white text-gray-900"
                                    value={formData.type}
                                    onChange={handleChange}
                                >
                                    <option value="book">Kitap</option>
                                    <option value="note">Ders Notu</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Fiyat (TL)</label>
                                <input
                                    type="number"
                                    name="price"
                                    min="0"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white text-gray-900 placeholder-gray-400"
                                    value={formData.price}
                                    onChange={handleChange}
                                    placeholder="0 = Ücretsiz"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Ders Adı</label>
                                <input
                                    type="text"
                                    name="course_name"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white text-gray-900 placeholder-gray-400"
                                    value={formData.course_name}
                                    onChange={handleChange}
                                    placeholder="Örn: MAT101"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Bölüm</label>
                                <input
                                    type="text"
                                    name="department"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white text-gray-900 placeholder-gray-400"
                                    value={formData.department}
                                    onChange={handleChange}
                                    placeholder="Örn: Bilgisayar Mühendisliği"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
                                <textarea
                                    name="description"
                                    rows="4"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white text-gray-900 placeholder-gray-400"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Kitabın durumu, ek notlar vb."
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Görsel Yükle</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 bg-white"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">İletişim E-postası</label>
                                <input
                                    type="email"
                                    name="contact_email"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-gray-100 text-gray-600"
                                    value={formData.contact_email}
                                    onChange={handleChange}
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <button
                                type="button"
                                onClick={() => navigate('/')}
                                className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
                            >
                                İptal
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition shadow-lg disabled:opacity-70"
                            >
                                {loading ? 'Yükleniyor...' : 'Paylaş'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
