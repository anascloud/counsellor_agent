<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function index(Request $request)
    {   
        // return $request->all();
        $query = Product::query();

        // Global search
        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                ->orWhere('description', 'LIKE', "%{$search}%")
                ->orWhere('price', 'LIKE', "%{$search}%");
            });
        }

        // Column filters
        if ($request->get('filters')) {
            $productName = $request->get('filters')[1]['value'];
            $productPrice = $request->get('filters')[3]['value'];
            $productDescription = $request->get('filters')[5]['value'];
            // dd($request->get('filters'));
            if($productName){
                $query->where('name', 'LIKE', "%{$productName}%");
            }
            if($productPrice){
                $query->where('price', '=', $productPrice);
            }
            if($productDescription){
                $query->where('description', 'LIKE', "%{$productDescription}%");
            }
        }

        // Sorting
        $sort = $request->get('sort', []); // get sort array, default empty
        if (!empty($sort) && is_array($sort)) {
            foreach ($sort as $sortItem) {
                // Ensure keys exist and provide defaults
                $column = $sortItem['id'] ?? null;
                $desc = isset($sortItem['desc']) ? (bool)$sortItem['desc'] : false;

                if ($column) {
                    $query->orderBy($column, $desc ? 'desc' : 'asc');
                }
            }
        } else {
            $query->orderBy('id', 'desc'); // default sorting
        }

        // Pagination
        $perPage = $request->get('per_page', 10);
        $products = $query->paginate($perPage)->appends($request->all());

        return Inertia::render('Products/Index', [
            'products' => $products, // ✅ return paginator directly
            'filters' => $request->only(['search', 'filters', 'sort', 'per_page']),
        ]);
    }

    public function create(){
        return Inertia::render('Products/Create');
    }

    public function store(Request $request){
       $request->validate([
        'name' => 'required|string|max:255',
        'price' => 'required|numeric',
        'description' => 'nullable|string'
       ]);

       Product::create($request->all());
       return redirect()->route('products.index')->with('message', 'Product created successfully');

    }

    public function edit(Product $product){
        return inertia::render('Products/Edit', compact('product'));
    }

    public function update(Request $request, Product $product){
        $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric',
            'description' => 'nullable|string'
        ]);

        $product->update([
            'name' => $request->input('name'),
            'price' => $request->input('price'),
            'description' => $request->input('description'),
        ]);

        return redirect()->route('products.index')->with('message', 'Product updated successfully');


    }

    public function destroy(Product $product){
        $product->delete();
        return redirect()->route('products.index')->with('message', 'Product deleted successfully');
    }

}
