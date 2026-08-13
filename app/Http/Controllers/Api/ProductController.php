<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    // Customer + Admin
    public function index()
    {
        $products = Product::with('category')
            ->where('status', true)
            ->latest()
            ->get();

        return response()->json([
            'products' => $products,
        ]);
    }

    // Customer + Admin
    public function show(Product $product)
    {
        $product->load('category');

        return response()->json([
            'product' => $product,
        ]);
    }

    // Admin only
    public function store(Request $request)
{
    $validated = $request->validate([
        'category_id' => ['required', 'exists:categories,id'],
        'name' => ['required', 'string', 'max:255'],
        'description' => ['nullable', 'string'],
        'price' => ['required', 'numeric', 'min:0'],
        'discount_price' => ['nullable', 'numeric', 'min:0'],
        'stock_quantity' => ['required', 'integer', 'min:0'],
        'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        'status' => ['nullable', 'boolean'],
    ]);

    if (
        isset($validated['discount_price']) &&
        $validated['discount_price'] >= $validated['price']
    ) {
        return response()->json([
            'message' => 'Discount price must be lower than the original price.',
        ], 422);
    }

    $imagePath = null;

    if ($request->hasFile('image')) {
        $imagePath = $request->file('image')->store('products', 'public');
    }

    $product = Product::create([
        'category_id' => $validated['category_id'],
        'name' => $validated['name'],
        'slug' => $this->generateSlug($validated['name']),
        'description' => $validated['description'] ?? null,
        'price' => $validated['price'],
        'discount_price' => $validated['discount_price'] ?? null,
        'stock_quantity' => $validated['stock_quantity'],
        'image' => $imagePath,
        'status' => $validated['status'] ?? true,
    ]);

    $product->load('category');

    return response()->json([
        'message' => 'Product created successfully.',
        'product' => $product,
    ], 201);
}

        

    // Admin only
    public function update(Request $request, Product $product)
{
    $validated = $request->validate([
        'category_id' => ['required', 'exists:categories,id'],
        'name' => ['required', 'string', 'max:255'],
        'description' => ['nullable', 'string'],
        'price' => ['required', 'numeric', 'min:0'],
        'discount_price' => ['nullable', 'numeric', 'min:0'],
        'stock_quantity' => ['required', 'integer', 'min:0'],
        'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        'status' => ['nullable', 'boolean'],
    ]);

    if (
        isset($validated['discount_price']) &&
        $validated['discount_price'] >= $validated['price']
    ) {
        return response()->json([
            'message' => 'Discount price must be lower than the original price.',
        ], 422);
    }

    $imagePath = $product->image;

    if ($request->hasFile('image')) {
        $imagePath = $request->file('image')->store('products', 'public');
    }

    $product->update([
        'category_id' => $validated['category_id'],
        'name' => $validated['name'],
        'slug' => $this->generateSlug(
            $validated['name'],
            $product->id
        ),
        'description' => $validated['description'] ?? null,
        'price' => $validated['price'],
        'discount_price' => $validated['discount_price'] ?? null,
        'stock_quantity' => $validated['stock_quantity'],
        'image' => $imagePath,
        'status' => $validated['status'] ?? true,
    ]);

    $product->load('category');

    return response()->json([
        'message' => 'Product updated successfully.',
        'product' => $product,
    ]);
}

    // Admin only
    public function destroy(Product $product)
    {
        if ($product->cartItems()->exists()) {
            return response()->json([
                'message' => 'Cannot delete a product that is currently in a cart.',
            ], 422);
        }

        if ($product->orderItems()->exists()) {
            return response()->json([
                'message' => 'Cannot delete a product that belongs to an order.',
            ], 422);
        }

        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully.',
        ]);
    }

    private function generateSlug(
        string $name,
        ?int $ignoreId = null
    ): string {
        $baseSlug = Str::slug($name);
        $slug = $baseSlug;
        $counter = 1;

        while (
            Product::where('slug', $slug)
                ->when(
                    $ignoreId,
                    fn ($query) => $query->where('id', '!=', $ignoreId)
                )
                ->exists()
        ) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        return $slug;
    }
}