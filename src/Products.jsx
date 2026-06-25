import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

// Fetcher function for list retrieval with category and pagination support
const fetchProducts = async (search, category, page = 1, limit = 8) => {
  const skip = (page - 1) * limit
  let url = `https://dummyjson.com/products?limit=${limit}&skip=${skip}`
  
  if (category) {
    url = `https://dummyjson.com/products/category/${category}?limit=${limit}&skip=${skip}`
  } else if (search) {
    url = `https://dummyjson.com/products/search?q=${encodeURIComponent(search)}&limit=${limit}&skip=${skip}`
  }

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to fetch the product catalog from server.')
  }
  return response.json()
}

// Fetcher function to load product categories
const getCategories = async () => {
  const response = await fetch('https://dummyjson.com/products/category-list')
  if (!response.ok) {
    throw new Error("Failed to fetch")
  }
  const data = await response.json()
  // Normalize the category string array to { slug, name } objects
  return data.map(cat => ({
    slug: cat,
    name: cat.replace(/-/g, ' ')
  }))
}

// Add Product using use Mutation
const addProduct = async (newProduct) => {
  const response = await fetch('https://dummyjson.com/products/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newProduct)
  })
  if (!response.ok) {
    throw new Error('Failed to create new product on the server.')
  }
  return response.json()
}



const Products = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Search & Filter States
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [page, setPage] = useState(1)
  const LIMIT = 8

  // Add Product Form States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newCategory, setNewCategory] = useState('beauty')

  // Load product categories via useQuery using the new getCategories fetcher
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  // Debounce input to reduce excessive API requests on every keystroke
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearchQuery(searchInput)
    }, 400)

    return () => clearTimeout(delayDebounceFn)
  }, [searchInput])

  // Custom handlers to manage clean transitions between search and category selection
  const handleSearchChange = (e) => {
    setSearchInput(e.target.value)
    setPage(1) // Reset to page 1 on search input change
    if (selectedCategory) {
      setSelectedCategory('') // Clear category if user starts typing search terms
    }
  }

  const handleCategorySelect = (categorySlug) => {
    setSelectedCategory(categorySlug)
    setPage(1) // Reset to page 1 on category change
    setSearchInput('') // Clear search text if user filters by category
    setSearchQuery('')
  }

  // React Query hook usage with searchQuery, selectedCategory, and page included in queryKey
  const { 
    data, 
    isLoading, 
    isError, 
    error, 
    isFetching,
    isPlaceholderData
  } = useQuery({
    queryKey: ['products', searchQuery, selectedCategory, page],
    queryFn: () => fetchProducts(searchQuery, selectedCategory, page, LIMIT),
    placeholderData: keepPreviousData,
  })

  const products = data?.products || []
  const totalProducts = data?.total || 0
  const hasNextPage = page * LIMIT < totalProducts

  // React Query mutation hook for adding a product
  const addMutation = useMutation({
    mutationFn: addProduct,
    onSuccess: (newlyAddedProduct) => {
      queryClient.setQueryData(['products', searchQuery, selectedCategory, page], (oldData) => {
        const mockProduct = {
          ...newlyAddedProduct,
          id: newlyAddedProduct.id || Date.now(), // Fallback ID
          thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=150&auto=format&fit=crop&q=60', 
        }
        if (!oldData) {
          return { products: [mockProduct], total: 1 }
        }
        return {
          ...oldData,
          products: [mockProduct, ...oldData.products],
          total: oldData.total + 1
        }
      })

      // Reset form states and close modal
      setNewTitle('')
      setNewPrice('')
      setNewDesc('')
      setNewCategory(categories[0]?.slug || 'beauty')
      setIsModalOpen(false)
    }
  })

  // Submit Handler for Add Product
  const handleAddSubmit = (e) => {
    e.preventDefault()
    if (!newTitle.trim() || !newPrice) return

    addMutation.mutate({
      title: newTitle,
      price: parseFloat(newPrice),
      description: newDesc,
      category: newCategory,
    })
  }

  // Premium Error Page state
  if (isError) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
        <div className="w-16 h-16 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mb-6 text-2xl border border-red-500/20">
          ⚠️
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Unable to Load Products</h2>
        <p className="text-gray-400 text-sm max-w-md mb-8 leading-relaxed">
          {error?.message || 'An unexpected error occurred while communicating with the catalog service.'}
        </p>
        <button 
          onClick={() => window.location.reload()} 
          className="bg-card-bg hover:bg-[#1c243a] border border-card-border text-gray-200 font-semibold px-6 py-3 rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header section with background updating indicator and Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-10 gap-6">
        <div>
          <span className="text-primary font-semibold tracking-wider text-xs uppercase">Curated Collection</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent flex items-center gap-3">
            Our Premium Products
            {isFetching && (
              <span className="relative flex h-3 w-3" title="Syncing data...">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
              </span>
            )}
          </h1>
        </div>

        {/* Search & Add Action row */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:max-w-2xl">
          {/* Premium Styled Search input */}
          <div className="relative w-full">
            <input 
              type="text"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search products (e.g., phone, laptop)..."
              className="w-full bg-card-bg border border-card-border hover:border-gray-500 focus:border-primary text-gray-100 placeholder-gray-500 rounded-xl px-4 py-3 pl-11 outline-none transition-all duration-200 text-sm shadow-inner"
            />
            <div className="absolute left-4 top-3.5 text-gray-500 pointer-events-none">
              🔍
            </div>
            {searchInput && (
              <button 
                onClick={() => {
                  setSearchInput('')
                  setSearchQuery('')
                }}
                className="absolute right-4 top-3 text-gray-400 hover:text-white cursor-pointer text-sm font-semibold transition-colors duration-150"
              >
                ✕
              </button>
            )}
          </div>

          {/* Add Product Trigger Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/45 transition-all duration-200 active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            + Add Product
          </button>
        </div>
      </div>

      {/* Dynamic Categories filter pills */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar scrollbar-none">
          <button
            onClick={() => handleCategorySelect('')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all duration-200 cursor-pointer ${
              !selectedCategory
                ? 'bg-primary border-primary text-white shadow-lg shadow-primary/25'
                : 'bg-card-bg border-card-border text-gray-400 hover:text-white hover:border-gray-500'
            }`}
          >
            All Products
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => handleCategorySelect(cat.slug)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all duration-200 capitalize cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-primary border-primary text-white shadow-lg shadow-primary/25'
                  : 'bg-card-bg border-card-border text-gray-400 hover:text-white hover:border-gray-500'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Render loading skeletons if isLoading (initial fetch) */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="bg-card-bg border border-card-border rounded-2xl overflow-hidden h-[380px] animate-pulse">
              <div className="aspect-video bg-[#1e2640]" />
              <div className="p-5 space-y-4">
                <div className="h-4 bg-[#1e2640] rounded w-2/3" />
                <div className="h-3 bg-[#1e2640] rounded w-1/2" />
                <div className="h-6 bg-[#1e2640] rounded w-1/4 pt-2" />
                <div className="h-9 bg-[#1e2640] rounded-xl w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-card-bg border border-card-border rounded-2xl">
          <p className="text-gray-400">No products found matching "{searchQuery}". Please try another term.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div 
                key={product.id} 
                className="group bg-card-bg border border-card-border rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 hover:-translate-y-1.5 flex flex-col h-full"
              >
                <div className="relative overflow-hidden aspect-video bg-slate-900 flex items-center justify-center">
                  <img
                    alt={product.title}
                    src={product.thumbnail}
                    loading="lazy"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="bg-primary/20 text-primary border border-primary/30 text-xs font-semibold px-2.5 py-0.5 rounded-full absolute top-3 left-3 backdrop-blur-md capitalize">
                    {product.category}
                  </span>
                  {product.rating && (
                    <span className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs font-semibold px-2.5 py-0.5 rounded-full absolute top-3 right-3 backdrop-blur-md flex items-center gap-1">
                      ★ {product.rating}
                    </span>
                  )}
                </div>

                <div className="p-5 flex flex-col flex-grow justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-100 group-hover:text-primary transition-colors duration-200 line-clamp-1">
                      {product.title}
                    </h3>
                    <p className="mt-2 text-sm text-gray-400 line-clamp-2 min-h-[40px]">
                      {product.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                        ${product.price}
                      </span>
                      {product.discountPercentage > 0 && (
                        <span className="text-xs text-green-400 font-semibold bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
                          {product.discountPercentage}% OFF
                        </span>
                      )}
                    </div>
                    <button 
                      onClick={() => navigate(`/product/${product.id}`)}
                      className="w-full bg-primary hover:bg-primary-hover text-white font-semibold py-2.5 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-primary/20 hover:shadow-primary/35 active:scale-[0.98] cursor-pointer text-center"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Premium UI Pagination Controls */}
          {totalProducts > LIMIT && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-12 pt-6 border-t border-card-border/50">
              <div className="text-xs sm:text-sm text-gray-400">
                Showing <span className="font-semibold text-gray-200">{(page - 1) * LIMIT + 1}</span> to{' '}
                <span className="font-semibold text-gray-200">{Math.min(page * LIMIT, totalProducts)}</span> of{' '}
                <span className="font-semibold text-gray-200">{totalProducts}</span> products
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 1 || isPlaceholderData}
                  onClick={() => setPage((old) => Math.max(old - 1, 1))}
                  className="bg-card-bg hover:bg-[#1a2236] border border-card-border disabled:opacity-30 disabled:hover:bg-card-bg disabled:cursor-not-allowed text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer flex items-center gap-1.5"
                >
                  ← Previous
                </button>
                <div className="bg-card-bg border border-card-border text-gray-300 px-4 py-2 rounded-xl text-sm font-semibold">
                  Page {page} of {Math.ceil(totalProducts / LIMIT)}
                </div>
                <button
                  type="button"
                  disabled={!hasNextPage || isPlaceholderData}
                  onClick={() => setPage((old) => old + 1)}
                  className="bg-card-bg hover:bg-[#1a2236] border border-card-border disabled:opacity-30 disabled:hover:bg-card-bg disabled:cursor-not-allowed text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer flex items-center gap-1.5"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal Dialog Backdrop */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-card-bg border border-card-border rounded-2xl w-full max-w-lg shadow-2xl p-6 relative overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Add New Product</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-white cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            {addMutation.isError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs mb-4">
                ⚠️ {addMutation.error?.message || 'Error occurred while creating product.'}
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="text-gray-400 text-xs font-semibold block mb-1">Product Title *</label>
                <input 
                  type="text" 
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Enter product title..."
                  className="w-full bg-[#0b0f19] border border-card-border focus:border-primary text-gray-200 text-sm rounded-xl px-4 py-3 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-400 text-xs font-semibold block mb-1">Price ($) *</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    step="0.01"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="29.99"
                    className="w-full bg-[#0b0f19] border border-card-border focus:border-primary text-gray-200 text-sm rounded-xl px-4 py-3 outline-none"
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-xs font-semibold block mb-1">Category</label>
                  <select 
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-[#0b0f19] border border-card-border focus:border-primary text-gray-200 text-sm rounded-xl px-4 py-3 outline-none capitalize"
                  >
                    {categories.length > 0 ? (
                      categories.map((cat) => (
                        <option key={cat.slug} value={cat.slug}>
                          {cat.name}
                        </option>
                      ))
                    ) : (
                      <option value="beauty">Beauty</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-gray-400 text-xs font-semibold block mb-1">Description</label>
                <textarea 
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe your product specs..."
                  rows="3"
                  className="w-full bg-[#0b0f19] border border-card-border focus:border-primary text-gray-200 text-sm rounded-xl px-4 py-3 outline-none resize-none"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-[#1a2236] hover:bg-[#202a42] text-gray-300 font-semibold py-3 rounded-xl transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={addMutation.isPending}
                  className="flex-1 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/35 transition-all duration-200 cursor-pointer"
                >
                  {addMutation.isPending ? 'Creating...' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Products