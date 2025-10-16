import { useState, useEffect } from 'react';
import { ShoppingCart, User, LogOut, Package, Settings } from 'lucide-react';
import { supabase } from './lib/supabase';
import { useAuth } from './contexts/AuthContext';
import { useCart } from './contexts/CartContext';
import { ProductCard } from './components/ProductCard';
import { CategoryFilter } from './components/CategoryFilter';
import { ProductFilters } from './components/ProductFilters';
import { AuthModal } from './components/Auth/AuthModal';
import { CartDrawer } from './components/Cart/CartDrawer';
import { CheckoutForm } from './components/Checkout/CheckoutForm';
import { OrderHistory } from './components/Orders/OrderHistory';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import type { Product } from './lib/types';

type View = 'shop' | 'orders' | 'admin' | 'checkout';

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [currentView, setCurrentView] = useState<View>('shop');
  const [orderSuccess, setOrderSuccess] = useState(false);

  const { user, profile, signOut, isAdmin } = useAuth();
  const { cartCount } = useCart();

  const categories = ['shoes', 'heels', 'sneakers', 'boots', 'loafers'];

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [
    selectedCategory,
    products,
    searchQuery,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  async function fetchProducts() {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }

  function applyFilters() {
    let filtered = [...products];

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (minPrice) {
      filtered = filtered.filter((p) => p.price >= parseFloat(minPrice));
    }

    if (maxPrice) {
      filtered = filtered.filter((p) => p.price <= parseFloat(maxPrice));
    }

    switch (sortBy) {
      case 'price_low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price_high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
      default:
        filtered.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
    }

    setFilteredProducts(filtered);
  }

  function handleCheckout() {
    setShowCart(false);
    setCurrentView('checkout');
  }

  function handleOrderSuccess() {
    setOrderSuccess(true);
    setCurrentView('orders');
    setTimeout(() => setOrderSuccess(false), 5000);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 bg-gray-200 font-serif text-[15px]">
          <div className="flex items-center justify-between ">
            <button
              onClick={() => setCurrentView('shop')}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <img src="/logo.png" alt="Yuji Itadori" width={65} height={65} className=' ' />

              <div>
                <h1 className="text-2xl font-bold !text-[#19183B]">ShopSphere</h1>
                <p className="text-xs text-gray-600">Premium Footwear</p>
              </div>
            </button>

            <div className="flex items-center gap-4">
              {user && (
                <>
                  <button
                    onClick={() => setCurrentView('shop')}
                    className={`px-3 py-2 rounded-lg transition-colors ${currentView === 'shop'
                        ? 'bg-[#19183B] text-white'
                        : 'text-gray-600 '
                      }`}
                  >
                    Shop
                  </button>
                  <button
                    onClick={() => setCurrentView('orders')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${currentView === 'orders'
                        ? 'bg-[#19183B] text-white'
                        : 'text-[#19183B] '
                      }`}
                  >
                    <Package size={18} className='text-[#19183B]' />
                    Orders
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => setCurrentView('admin')}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${currentView === 'admin'
                          ? 'bg-slate-900 text-white'
                          : 'text-gray-600 '
                        }`}
                    >
                      <Settings size={18} />
                      Admin
                    </button>
                  )}
                  <button
                    onClick={() => setShowCart(true)}
                    className="relative p-2 text-[#19183B] rounded-lg"
                  >
                    <ShoppingCart size={24} className='text-[#1B3C53]'/>
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </>
              )}

              {user ? (
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {profile?.full_name || 'User'}
                    </p>
                    {isAdmin && (
                      <p className="text-xs text-[#19183B] font-medium">Admin</p>
                    )}
                  </div>
                  <button
                    onClick={signOut}
                    className="p-2 text-[#19183B]  rounded-lg"
                    title="Sign Out"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <User size={18} className='text-[#19183B]'/>
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'shop' && (
          <>
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />

            <ProductFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onMinPriceChange={setMinPrice}
              onMaxPriceChange={setMaxPrice}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />

            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No products found</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setMinPrice('');
                    setMaxPrice('');
                    setSelectedCategory('all');
                  }}
                  className="mt-4 text-slate-900 hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAuthRequired={() => setShowAuthModal(true)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {currentView === 'orders' && user && (
          <>
            {orderSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-lg mb-6">
                Order placed successfully! Thank you for your purchase.
              </div>
            )}
            <OrderHistory />
          </>
        )}

        {currentView === 'admin' && isAdmin && <AdminDashboard />}

        {currentView === 'checkout' && user && (
          <CheckoutForm
            onSuccess={handleOrderSuccess}
            onCancel={() => setCurrentView('shop')}
          />
        )}
      </main>

      <footer className="bg-white mt-16 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-600">
            ShopSphere - Your Premium Footwear Destination
          </p>
        </div>
      </footer>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />

      {user && (
        <CartDrawer
          isOpen={showCart}
          onClose={() => setShowCart(false)}
          onCheckout={handleCheckout}
        />
      )}
    </div>
  );
}

export default App;
