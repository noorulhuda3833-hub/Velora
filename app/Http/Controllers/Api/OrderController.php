<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    /**
     * Create an order from the authenticated user's cart.
     */
    public function store(Request $request)
    {
        $request->validate([
            'shipping_name' => ['required', 'string', 'max:255'],
            'shipping_phone' => ['required', 'string', 'max:50'],
            'shipping_address' => ['required', 'string', 'max:1000'],
        ]);

        $cart = $request->user()
            ->cart()
            ->with('items.product')
            ->first();

        if (!$cart || $cart->items->isEmpty()) {
            return response()->json([
                'message' => 'Your cart is empty.',
            ], 422);
        }

        foreach ($cart->items as $item) {
            if (!$item->product || !$item->product->status) {
                return response()->json([
                    'message' => 'One of the products in your cart is unavailable.',
                ], 422);
            }

            if ($item->quantity > $item->product->stock_quantity) {
                return response()->json([
                    'message' => "Not enough stock available for {$item->product->name}.",
                ], 422);
            }
        }

        $total = 0;

        foreach ($cart->items as $item) {
            $price = $item->product->discount_price
                ?? $item->product->price;

            $total += $price * $item->quantity;
        }

        $order = DB::transaction(function () use (
            $request,
            $cart,
            $total
        ) {
            $order = Order::create([
                'user_id' => $request->user()->id,
                'total_amount' => $total,
                'status' => 'pending',
                'shipping_name' => $request->shipping_name,
                'shipping_phone' => $request->shipping_phone,
                'shipping_address' => $request->shipping_address,
            ]);

            foreach ($cart->items as $cartItem) {
                $product = $cartItem->product;

                $price = $product->discount_price
                    ?? $product->price;

                $order->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $cartItem->quantity,
                    'price' => $price,
                ]);

                $product->decrement(
                    'stock_quantity',
                    $cartItem->quantity
                );
            }

            // Empty cart after successful order
            $cart->items()->delete();

            return $order;
        });

        $order->load('items.product');

        return response()->json([
            'message' => 'Order placed successfully.',
            'order' => $order,
        ], 201);
    }


    /**
     * Get authenticated user's orders.
     */
    public function index(Request $request)
    {
        $orders = Order::with('items.product')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'orders' => $orders,
        ]);
    }


    /**
     * Show authenticated user's order.
     */
    public function show(Request $request, Order $order)
    {
        if ($order->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Order not found.',
            ], 404);
        }

        $order->load('items.product');

        return response()->json([
            'order' => $order,
        ]);
    }


    

    /**
     * Admin: Get all orders.
     */
    public function adminIndex()
    {
        $orders = Order::with([
            'user',
            'items.product',
        ])
            ->latest()
            ->get();

        return response()->json([
            'orders' => $orders,
        ]);
    }


    /**
     * Admin: Get a single order.
     */
    public function adminShow(Order $order)
    {
        $order->load([
            'user',
            'items.product',
        ]);

        return response()->json([
            'order' => $order,
        ]);
    }


    /**
     * Admin: Update order status.
     */
    public function updateStatus(
        Request $request,
        Order $order
    ) {
        $request->validate([
            'status' => [
                'required',
                'string',
                'in:pending,processing,shipped,delivered,cancelled',
            ],
        ]);

        $order->update([
            'status' => $request->status,
        ]);

        $order->load([
            'user',
            'items.product',
        ]);

        return response()->json([
            'message' => 'Order status updated successfully.',
            'order' => $order,
        ]);
    }
}