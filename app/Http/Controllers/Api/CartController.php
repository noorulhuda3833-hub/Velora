<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;

class CartController extends Controller
{
    /**
     * Get the current user's cart.
     */
    public function index(Request $request)
    {
        $cart = Cart::firstOrCreate([
            'user_id' => $request->user()->id,
        ]);

        $cart->load('items.product.category');

        return response()->json([
            'cart' => $cart,
        ]);
    }

    /*
     * Add a product to the cart.
     */
    public function store(Request $request)
    {
        $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['nullable', 'integer', 'min:1'],
        ]);

        $product = Product::findOrFail($request->product_id);

        if (!$product->status) {
            return response()->json([
                'message' => 'This product is currently unavailable.',
            ], 422);
        }

        $quantity = $request->quantity ?? 1;

        if ($quantity > $product->stock_quantity) {
            return response()->json([
                'message' => 'Not enough stock available.',
            ], 422);
        }

        $cart = Cart::firstOrCreate([
            'user_id' => $request->user()->id,
        ]);

        $cartItem = CartItem::where('cart_id', $cart->id)
            ->where('product_id', $product->id)
            ->first();

        if ($cartItem) {
            $newQuantity = $cartItem->quantity + $quantity;

            if ($newQuantity > $product->stock_quantity) {
                return response()->json([
                    'message' => 'Not enough stock available.',
                ], 422);
            }

            $cartItem->update([
                'quantity' => $newQuantity,
            ]);
        } else {
            $cartItem = CartItem::create([
                'cart_id' => $cart->id,
                'product_id' => $product->id,
                'quantity' => $quantity,
            ]);
        }

        $cartItem->load('product.category');

        return response()->json([
            'message' => 'Product added to cart.',
            'item' => $cartItem,
        ], 201);
    }

    /**
     * Update the quantity of an existing cart item.
     */
    public function update(Request $request, CartItem $cartItem)
    {
        $request->validate([
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $cart = Cart::where('user_id', $request->user()->id)
            ->first();

        if (!$cart || $cartItem->cart_id !== $cart->id) {
            return response()->json([
                'message' => 'Cart item not found.',
            ], 404);
        }

        $product = $cartItem->product;

        if (!$product->status) {
            return response()->json([
                'message' => 'This product is currently unavailable.',
            ], 422);
        }

        if ($request->quantity > $product->stock_quantity) {
            return response()->json([
                'message' => 'Not enough stock available.',
            ], 422);
        }

        $cartItem->update([
            'quantity' => $request->quantity,
        ]);

        $cartItem->load('product.category');

        return response()->json([
            'message' => 'Cart quantity updated.',
            'item' => $cartItem,
        ]);
    }

    /**
     * Remove an item from the cart.
     */
    public function destroy(Request $request, CartItem $cartItem)
    {
        $cart = Cart::where('user_id', $request->user()->id)
            ->first();

        if (!$cart || $cartItem->cart_id !== $cart->id) {
            return response()->json([
                'message' => 'Cart item not found.',
            ], 404);
        }

        $cartItem->delete();

        return response()->json([
            'message' => 'Product removed from cart.',
        ]);
    }
}