import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// Fetcher function to load single product by ID
const fetchProductById = async (id) => {
  const response = await fetch(`https://dummyjson.com/products/${id}`)
  if (!response.ok) {
    throw new Error('Product not found or system is offline.')
  }
  return response.json()
}

// Mutation function to update product details on the server
const updateProduct = async ({ id, title }) => {
  const targetId = id || 1
  const response = await fetch(`https://dummyjson.com/products/${targetId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: title || 'iPhone Galaxy +1'
    })
  })
  if (!response.ok) {
    throw new Error('Failed to update data')
  }
  return response.json()
}

// Fetcher function to add product to cart
const addToCart = async ({ productId, quantity }) => {
  const response = await fetch('https://dummyjson.com/carts/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: 1, // Dummy user ID for simulation
      products: [
        {
          id: productId,
          quantity: quantity
        }
      ]
    })
  })
  if (!response.ok) {
    throw new Error('Failed to add product to the cart.')
  }
  return response.json()
}

// Fetcher function to delete product on the server
const deleteProduct = async (id) => {
  const response = await fetch(`https://dummyjson.com/products/${id}`, {
    method: 'DELETE',
  })
  if (!response.ok) {
    throw new Error("Failed to delete product")
  }
  return response.json()
}

const Product = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  // React Query hook usage for details fetching
  const { 
    data: product, 
    isLoading, 
    isError, 
    error,
    isFetching
  } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProductById(id),
    enabled: !!id,
  })

  const queryClient = useQueryClient()

  // React Query mutation hook to update the product details
  const updateMutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: (updatedProduct) => {
      // Update the cache for this product instantly with the new data
      queryClient.setQueryData(['product', id], updatedProduct)
    }
  })

  // React Query mutation hook to add product to cart
  const addToCartMutation = useMutation({
    mutationFn: addToCart,
  })

  // React Query mutation hook to delete the product
  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      // Invalidate the cache of products list
      queryClient.invalidateQueries({ queryKey: ['products'] })
      // Navigate back to the products catalog page
      navigate('/products')
    }
  })

  // Loading state (Skeleton Loader)
  if (isLoading) {
    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="h-6 w-32 bg-[#1e2640] rounded animate-pulse mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-square bg-[#1e2640] rounded-2xl animate-pulse" />
          <div className="space-y-6">
            <div className="h-8 bg-[#1e2640] rounded w-3/4 animate-pulse" />
            <div className="h-4 bg-[#1e2640] rounded w-1/4 animate-pulse" />
            <div className="h-20 bg-[#1e2640] rounded animate-pulse" />
            <div className="h-10 bg-[#1e2640] rounded w-1/3 animate-pulse" />
            <div className="h-12 bg-[#1e2640] rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (isError) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
        <div className="w-16 h-16 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mb-6 text-2xl border border-red-500/20">
          ⚠️
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Product Not Found</h2>
        <p className="text-gray-400 text-sm max-w-md mb-8 leading-relaxed">
          {error?.message || 'We could not fetch details for this product.'}
        </p>
        <button 
          onClick={() => navigate('/products')} 
          className="bg-card-bg hover:bg-[#1c243a] border border-card-border text-gray-200 font-semibold px-6 py-3 rounded-xl transition-all duration-200 cursor-pointer"
        >
          Back to Catalog
        </button>
      </div>
    )
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Navigation Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => navigate('/products')}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors duration-200 group cursor-pointer"
        >
          <span className="transform group-hover:-translate-x-1 transition-transform duration-200">←</span> Back to Products
        </button>
        {isFetching && (
          <span className="text-xs text-primary font-medium flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-ping" />
            Syncing data...
          </span>
        )}
      </div>

      {product && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          {/* Left Column: Product Image */}
          <div className="relative aspect-square bg-[#151b2c] border border-card-border rounded-2xl overflow-hidden shadow-lg shadow-black/30 flex items-center justify-center">
            <img 
              src={product.images?.[0] || product.thumbnail} 
              alt={product.title} 
              className="max-h-full max-w-full object-contain p-6 transform hover:scale-105 transition-transform duration-300"
            />
            {product.discountPercentage > 0 && (
              <span className="bg-green-500/20 text-green-400 border border-green-500/30 text-xs font-bold px-3 py-1 rounded-full absolute top-4 left-4 backdrop-blur-md">
                {product.discountPercentage}% OFF
              </span>
            )}
            <span className="bg-primary/20 text-primary border border-primary/30 text-xs font-semibold px-3 py-1 rounded-full absolute top-4 right-4 backdrop-blur-md uppercase tracking-wider">
              {product.category}
            </span>
          </div>

          {/* Right Column: Product Info */}
          <div className="space-y-6">
            <div>
              {product.brand && (
                <span className="text-primary text-xs font-bold uppercase tracking-widest">{product.brand}</span>
              )}
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1 leading-tight">
                {product.title}
              </h1>
              
              <div className="flex items-center gap-4 mt-3">
                {product.rating && (
                  <div className="flex items-center gap-1 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 px-2.5 py-0.5 rounded text-sm font-semibold">
                    ★ {product.rating}
                  </div>
                )}
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${
                  product.stock > 10 
                    ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}>
                  {product.stock > 10 ? `In Stock (${product.stock})` : `Low Stock (${product.stock})`}
                </span>
              </div>
            </div>

            <hr className="border-card-border" />

            {/* Price section */}
            <div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                  ${product.price}
                </span>
                {product.discountPercentage > 0 && (
                  <span className="text-sm text-gray-400 line-through">
                    ${(product.price / (1 - product.discountPercentage / 100)).toFixed(2)}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">VAT and shipping taxes calculated at checkout.</p>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-gray-200 font-semibold text-sm">Product Description</h3>
              <p className="text-gray-400 text-sm mt-2 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Specifications Details Grid */}
            <div className="grid grid-cols-2 gap-4 bg-card-bg/50 border border-card-border/50 rounded-xl p-4 text-xs">
              <div>
                <span className="text-gray-500 block">Warranty</span>
                <span className="text-gray-300 font-medium">{product.warrantyInformation || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Shipping</span>
                <span className="text-gray-300 font-medium">{product.shippingInformation || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Return Policy</span>
                <span className="text-gray-300 font-medium">{product.returnPolicy || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Dimensions</span>
                <span className="text-gray-300 font-medium">
                  {product.dimensions 
                    ? `${product.dimensions.width}w x ${product.dimensions.height}h x ${product.dimensions.depth}d cm` 
                    : 'N/A'}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              <button 
                onClick={() => addToCartMutation.mutate({ productId: product.id, quantity: 1 })}
                disabled={addToCartMutation.isPending || deleteMutation.isPending}
                className="flex-1 bg-gradient-to-r from-indigo-500 to-primary hover:from-indigo-600 hover:to-primary-hover text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 shadow-lg shadow-primary/20 hover:shadow-primary/45 active:scale-[0.98] cursor-pointer disabled:opacity-50"
              >
                {addToCartMutation.isPending ? 'Adding...' : 'Add to Shopping Cart'}
              </button>
              
              <button 
                onClick={() => updateMutation.mutate({ id: product.id, title: 'iPhone Galaxy +1' })}
                disabled={updateMutation.isPending || deleteMutation.isPending}
                className="flex-1 bg-[#1a2236] hover:bg-[#202a42] border border-card-border disabled:opacity-50 text-gray-300 font-bold py-3.5 px-6 rounded-xl transition-all duration-300 hover:text-white active:scale-[0.98] cursor-pointer text-center"
              >
                {updateMutation.isPending ? 'Updating...' : 'Update Product Title'}
              </button>

              <button 
                onClick={() => {
                  if (window.confirm("Are you sure you want to delete this product?")) {
                    deleteMutation.mutate(product.id)
                  }
                }}
                disabled={deleteMutation.isPending}
                className="flex-1 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 disabled:opacity-50 text-red-400 font-bold py-3.5 px-6 rounded-xl transition-all duration-300 active:scale-[0.98] cursor-pointer text-center"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete Product'}
              </button>
            </div>

            {updateMutation.isError && (
              <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-lg mt-3">
                ⚠️ Error: {updateMutation.error.message}
              </div>
            )}
            {updateMutation.isSuccess && (
              <div className="text-xs text-green-400 bg-green-500/10 border border-green-500/20 p-2.5 rounded-lg mt-3">
                ✓ Title updated to "iPhone Galaxy +1" successfully!
              </div>
            )}

            {addToCartMutation.isError && (
              <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-lg mt-3">
                ⚠️ Error adding to cart: {addToCartMutation.error.message}
              </div>
            )}
            {addToCartMutation.isSuccess && (
              <div className="text-xs text-green-400 bg-green-500/10 border border-green-500/20 p-2.5 rounded-lg mt-3">
                ✓ Product added to cart successfully! (Total items in mock cart: {addToCartMutation.data.totalProducts})
              </div>
            )}

            {deleteMutation.isError && (
              <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-lg mt-3">
                ⚠️ Error deleting product: {deleteMutation.error.message}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Product
