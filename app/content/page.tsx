'use client';

import { useState } from 'react';
import { PRODUCTS } from '@/lib/mock/products';
import { useShopStore } from '@/store/shopStore';
import { BulkGenerateForm } from '@/components/content/BulkGenerateForm';
import { ProductListingCard } from '@/components/content/ProductListingCard';
import { Sparkles } from 'lucide-react';

export default function ContentPage() {
  const { generatedListings } = useShopStore();
  const [showResults, setShowResults] = useState(false);

  const generatedProductIds = [...new Set(generatedListings.map(l => l.productId))];
  const generatedProducts = PRODUCTS.filter(p => generatedProductIds.includes(p.id));

  return (
    <div className="flex h-full gap-0 lg:gap-6 p-0 lg:p-6">
      {/* Left panel — form */}
      <div className="w-full lg:w-72 xl:w-80 shrink-0 bg-white border-r border-gray-100 lg:border lg:rounded-2xl p-5 overflow-y-auto">
        <h2 className="text-sm font-semibold text-gray-900 mb-1">Generate Listings</h2>
        <p className="text-xs text-gray-500 mb-5">Select products and platforms, then generate SEO-optimized listings with trend signals.</p>
        <BulkGenerateForm onGenerated={() => setShowResults(true)} />
      </div>

      {/* Right panel — results */}
      <div className="flex-1 overflow-y-auto p-5 lg:p-0">
        {generatedListings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-16">
            <div className="w-12 h-12 rounded-2xl bg-brand-100 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-brand-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">No listings generated yet</p>
              <p className="text-xs text-gray-400 mt-1">Select products and click Generate Listings</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-gray-500">
              {generatedListings.length} listing{generatedListings.length !== 1 ? 's' : ''} generated for {generatedProducts.length} product{generatedProducts.length !== 1 ? 's' : ''}
            </p>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {generatedProducts.map(product => (
                <ProductListingCard
                  key={product.id}
                  product={product}
                  listings={generatedListings.filter(l => l.productId === product.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
