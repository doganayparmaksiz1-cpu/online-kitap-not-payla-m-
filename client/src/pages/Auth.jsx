
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Auth({ setUser }) {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [isAdminLogin, setIsAdminLogin] = useState(false);
    const [university, setUniversity] = useState('');
    const [department, setDepartment] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const universities = [
        "Orta Doğu Teknik Üniversitesi (ODTÜ)",
        "İstanbul Teknik Üniversitesi (İTÜ)",
        "Boğaziçi Üniversitesi",
        "Hacettepe Üniversitesi",
        "Ankara Üniversitesi",
        "Koç Üniversitesi",
        "Bilkent Üniversitesi",
        "Sabancı Üniversitesi",
        "Yıldız Teknik Üniversitesi (YTÜ)",
        "Ege Üniversitesi",
        "Dokuz Eylül Üniversitesi",
        "Gazi Üniversitesi",
        "İstanbul Üniversitesi",
        "Marmara Üniversitesi",
        "Çukurova Üniversitesi",
        "Akdeniz Üniversitesi",
        "Anadolu Üniversitesi",
        "Sakarya Üniversitesi",
        "Kocaeli Üniversitesi",
        "Uludağ Üniversitesi",
        "Erciyes Üniversitesi",
        "Karadeniz Teknik Üniversitesi (KTÜ)",
        "Selçuk Üniversitesi",
        "Fırat Üniversitesi",
        "Ondokuz Mayıs Üniversitesi",
        "İnönü Üniversitesi",
        "Gebze Teknik Üniversitesi",
        "İzmir Yüksek Teknoloji Enstitüsü (İYTE)",
        "Galatasaray Üniversitesi",
        "Mimar Sinan Güzel Sanatlar Üniversitesi",
        "Türk-Alman Üniversitesi",
        "Diğer"
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage(''); // Clear success message on new submission
        setLoading(true);

        let endpoint;
        let payload;

        if (isAdminLogin) {
            endpoint = '/api/auth/login';
            payload = { email, password };
        } else {
            endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
            payload = isLogin
                ? { email, password }
                : { email, password, university, department }; // Include university and department for registration
        }

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.error || 'Bir hata oluştu.');

            if (isLogin || isAdminLogin) { // Handle successful login for both user and admin
                setUser(data.user);
                localStorage.setItem('user', JSON.stringify(data.user));
                navigate(isAdminLogin ? '/admin' : '/'); // Redirect to admin dashboard or user home
            } else { // Handle successful registration
                setSuccessMessage('Kayıt başarılı! Hesabınız yönetici onayı bekliyor. Onaylandığında giriş yapabileceksiniz.');
                setIsLogin(true); // Switch to login mode after successful registration
                setEmail('');
                setPassword('');
                setUniversity('');
                setDepartment('');
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleAdminMode = () => {
        setIsAdminLogin(!isAdminLogin);
        setIsLogin(true); // Always switch to login mode when toggling admin
        setEmail(isAdminLogin ? '' : 'admin@univ.edu.tr'); // Pre-fill admin email or clear for user
        setPassword(''); // Clear password
        setError(''); // Clear any previous errors
    };

    return (
        <div className="flex min-h-screen">
            {/* Left Side - Image & Branding */}
            <div className="hidden lg:flex w-1/2 bg-indigo-600 relative overflow-hidden items-center justify-center">
                <div className={`absolute inset - 0 bg - cover bg - center opacity - 20 mix - blend - multiply transition - all duration - 1000 ${isAdminLogin ? "bg-[url('https://images.unsplash.com/photo-1507208773393-40d98150321c?q=80&w=1974&auto=format&fit=crop')]" : "bg-[url('https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=2070&auto=format&fit=crop')]"} `}></div>
                <div className="relative z-10 text-center px-12">
                    <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-4xl mb-8 mx-auto shadow-2xl">
                        {isAdminLogin ? '🛡️' : '🎓'}
                    </div>
                    <h1 className="text-5xl font-extrabold text-white mb-6">
                        {isAdminLogin ? 'Yönetici Paneli' : 'Kampüs Pazar'}
                    </h1>
                    <p className="text-xl text-indigo-100 font-light leading-relaxed">
                        {isAdminLogin ? 'Platform içeriğini yönet, güvenliği sağla.' : 'Üniversiteliler için güvenli kitap ve not paylaşım platformu.'}
                        <br />{isAdminLogin ? 'Sadece yetkili personel erişebilir.' : 'İhtiyacın olanı bul, fazlanı paylaş.'}
                    </p>
                </div>

                {/* Abstract Shapes */}
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center bg-white px-4 sm:px-12 relative">
                {/* Admin Toggle Top Right */}
                <button
                    onClick={toggleAdminMode}
                    className="absolute top-8 right-8 text-sm font-medium text-gray-500 hover:text-indigo-600 transition flex items-center gap-2"
                >
                    {isAdminLogin ? '← Öğrenci Girişi' : '👮 Yönetici Girişi'}
                </button>

                <div className="w-full max-w-md">
                    <div className="text-center mb-10 lg:hidden">
                        <div className="inline-block p-3 bg-indigo-50 rounded-xl text-3xl mb-4">{isAdminLogin ? '🛡️' : '🎓'}</div>
                        <h2 className="text-2xl font-bold text-gray-900">{isAdminLogin ? 'Yönetici Paneli' : 'Kampüs Pazar'}</h2>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">
                            {isAdminLogin ? 'Yönetici Girişi 🔒' : (isLogin ? 'Hoş Geldin! 👋' : 'Hemen Aramıza Katıl 🚀')}
                        </h2>
                        <p className="text-gray-500">
                            {isAdminLogin ? 'Devam etmek için yönetici kimliğinle giriş yap.' : (isLogin ? 'Hesabına giriş yap ve keşfetmeye başla.' : 'Sadece üniversite e-postası ile kayıt olabilirsin.')}
                        </p>
                    </div>



                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Üniversite E-postası</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    required
                                    placeholder="ornek@univ.edu.tr"
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                <span className="absolute left-3 top-3.5 text-gray-400">✉️</span>
                            </div>
                        </div>

                        {!isLogin && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Üniversite</label>
                                    <select
                                        value={university}
                                        onChange={(e) => setUniversity(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition"
                                        required
                                    >
                                        <option value="">Üniversite Seçin</option>
                                        {universities.map((uni, index) => (
                                            <option key={index} value={uni}>{uni}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Bölüm</label>
                                    <input
                                        type="text"
                                        value={department}
                                        onChange={(e) => setDepartment(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition"
                                        placeholder="Örn: Bilgisayar Mühendisliği"
                                        required
                                    />
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Şifre</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    required
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <span className="absolute left-3 top-3.5 text-gray-400">🔒</span>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm flex items-center gap-2">
                                ⚠️ {error}
                            </div>
                        )}
                        {successMessage && (
                            <div className="bg-green-50 text-green-600 p-4 rounded-lg text-sm flex items-center gap-2">
                                ✅ {successMessage}
                            </div>
                        )}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all duration-200 disabled:opacity-50 transform hover:-translate-y-0.5"
                        >
                            {loading ? 'İşleniyor...' : (isLogin ? 'Giriş Yap' : 'Kayıt Ol')}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                        <p className="text-gray-600">
                            {isLogin ? "Hesabın yok mu?" : "Zaten hesabın var mı?"}
                            <button
                                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                                className="ml-2 font-bold text-indigo-600 hover:text-indigo-800 transition"
                            >
                                {isLogin ? 'Hemen Kayıt Ol' : 'Giriş Yap'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
