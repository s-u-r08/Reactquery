import { Routes, Route, NavLink, useNavigate } from "react-router-dom";
import Products from "./Products";
import Product from "./Product";

function App() {
  const navigate = useNavigate();

  return (
    <div className="font-sans antialiased min-h-screen flex flex-col bg-dark-bg text-[#f3f4f6]">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-dark-bg/85 border-b border-card-border transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <div className="w-9 h-9 bg-gradient-to-tr from-indigo-500 to-cyan-400 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-primary/20">
              S
            </div>
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              ShopSphere
            </span>
          </div>

          <nav className="flex items-center gap-6">
            <NavLink 
              to="/" 
              className={({ isActive }) => 
                `text-sm font-semibold tracking-wide transition-all duration-200 ${
                  isActive 
                    ? "text-primary border-b-2 border-primary pb-1 mt-0.5" 
                    : "text-gray-400 hover:text-gray-200"
                }`
              }
            >
              Home
            </NavLink>
            <NavLink 
              to="/products" 
              className={({ isActive }) => 
                `text-sm font-semibold tracking-wide transition-all duration-200 ${
                  isActive 
                    ? "text-primary border-b-2 border-primary pb-1 mt-0.5" 
                    : "text-gray-400 hover:text-gray-200"
                }`
              }
            >
              Products
            </NavLink>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow relative">
        <Routes>
          <Route 
            path="/" 
            element={
              <div className="relative min-h-[calc(100vh-64px)] flex items-center justify-center overflow-hidden py-16 px-4">
                {/* Background decorative blobs */}
                <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl -z-10 animate-pulse" />

                <div className="max-w-3xl mx-auto text-center space-y-8">
                  <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/25 rounded-full px-4 py-1.5 text-xs text-primary font-semibold tracking-wider uppercase">
                    ✨ Welcome to the Future of Shopping
                  </div>
                  
                  <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
                    Curating Elegance,<br/>
                    <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                      Delivering Quality
                    </span>
                  </h1>

                  <p className="text-lg text-gray-400 max-w-2xl mx-auto font-normal leading-relaxed">
                    Explore our handpicked premium collections curated to elevate your lifestyle. Real-time updates, secure payments, and worldwide shipping.
                  </p>

                  <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <button 
                      onClick={() => navigate("/products")}
                      className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white font-semibold px-8 py-3.5 rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
                    >
                      Browse Products
                    </button>
                    <button 
                      onClick={() => navigate("/products")}
                      className="w-full sm:w-auto bg-card-bg hover:bg-[#1c243a] border border-card-border text-gray-200 font-semibold px-8 py-3.5 rounded-xl transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
                    >
                      View Collections
                    </button>
                  </div>

                  {/* Highlights Grid */}
                  <div className="pt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left border-t border-card-border/50">
                    <div className="p-5 bg-card-bg/50 border border-card-border/50 rounded-2xl">
                      <div className="text-primary text-xl mb-2">🚚</div>
                      <h3 className="text-white font-bold text-sm">Free Global Delivery</h3>
                      <p className="text-xs text-gray-400 mt-1">On all orders above $100 with easy trackable shipping.</p>
                    </div>
                    <div className="p-5 bg-card-bg/50 border border-card-border/50 rounded-2xl">
                      <div className="text-primary text-xl mb-2">🛡️</div>
                      <h3 className="text-white font-bold text-sm">Secure Payment</h3>
                      <p className="text-xs text-gray-400 mt-1">100% secure checkout with SSL & multiple payment methods.</p>
                    </div>
                    <div className="p-5 bg-card-bg/50 border border-card-border/50 rounded-2xl">
                      <div className="text-primary text-xl mb-2">💎</div>
                      <h3 className="text-white font-bold text-sm">Premium Quality</h3>
                      <p className="text-xs text-gray-400 mt-1">Every item undergoes strict inspection for quality assurance.</p>
                    </div>
                  </div>
                </div>
              </div>
            } 
          />
          <Route path="/products" element={<Products />} />
          <Route path="/product/:id" element={<Product />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
