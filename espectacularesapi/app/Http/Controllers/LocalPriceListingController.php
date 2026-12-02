<?php

namespace App\Http\Controllers;

use App\Models\Entities\LocalPriceListing;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class LocalPriceListingController extends BaseCrudController
{
    protected function model(): string
    {
        return LocalPriceListing::class;
    }

    protected function rulesStore(Request $request): array
    {
        return [
            'listing_number' => ['nullable', 'string', 'max:50', 'unique:local_price_listings,listing_number'],
            'location' => ['nullable', 'string', 'max:255'],
            'type' => ['nullable', 'string', 'max:80'],
            'subtype' => ['nullable', 'string', 'max:80'],
            'view' => ['nullable', 'string', 'max:80'],
            'has_lights' => ['nullable', 'boolean'],
            'width_m' => ['nullable', 'numeric', 'min:0'],
            'height_m' => ['nullable', 'numeric', 'min:0'],
            'monthly_rent' => ['nullable', 'numeric', 'min:0'],
            'coordinates' => ['nullable', 'string', 'max:120'],
            'client_name' => ['nullable', 'string', 'max:255'], 'ad_number' => ['nullable', 'string', 'max:80'], 'measure' => ['nullable', 'string', 'max:100'], 'campaign' => ['nullable', 'string', 'max:255'], 'received_at' => ['nullable', 'date_format:Y-m-d'], 'image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:15360'],
        ];
    }

    protected function rulesUpdate(Request $request): array
    {
        $id = $request->route('id') ?? $request->route()[2]['id'] ?? null;

        return [
            'listing_number' => ['sometimes', 'nullable', 'string', 'max:50', "unique:local_price_listings,listing_number,{$id}"],
            'location' => ['sometimes', 'nullable', 'string', 'max:255'],
            'type' => ['sometimes', 'nullable', 'string', 'max:80'],
            'subtype' => ['sometimes', 'nullable', 'string', 'max:80'],
            'view' => ['sometimes', 'nullable', 'string', 'max:80'],
            'has_lights' => ['sometimes', 'nullable', 'boolean'],
            'width_m' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'height_m' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'monthly_rent' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'coordinates' => ['sometimes', 'nullable', 'string', 'max:120'],
            'client_name' => ['sometimes', 'nullable', 'string', 'max:255'], 'ad_number' => ['sometimes', 'nullable', 'string', 'max:80'], 'measure' => ['sometimes', 'nullable', 'string', 'max:100'], 'campaign' => ['sometimes', 'nullable', 'string', 'max:255'], 'received_at' => ['sometimes', 'nullable', 'date_format:Y-m-d'], 'image' => ['sometimes', 'nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:15360'],
        ];
    }

    protected function applyIndexQuery($query, Request $request)
    {
        // Filtros abiertos: tipo y vista aceptan cualquier texto capturado.
        if ($request->filled('type')) {
            $query->where('type', 'like', '%' . trim((string) $request->get('type')) . '%');
        }

        if ($request->filled('view')) {
            $query->where('view', 'like', '%' . trim((string) $request->get('view')) . '%');
        }

        if ($request->has('has_lights') && in_array((string) $request->get('has_lights'), ['0', '1'], true)) {
            $query->where('has_lights', (int) $request->get('has_lights'));
        }

        if ($request->filled('monthly_rent_from')) {
            $query->where('monthly_rent', '>=', (float) $request->get('monthly_rent_from'));
        }

        if ($request->filled('monthly_rent_to')) {
            $query->where('monthly_rent', '<=', (float) $request->get('monthly_rent_to'));
        }

        if ($request->filled('q')) {
            $term = trim((string) $request->get('q'));
            $query->where(function ($inner) use ($term) {
                $inner->where('listing_number', 'like', "%{$term}%")
                    ->orWhere('location', 'like', "%{$term}%")
                    ->orWhere('type', 'like', "%{$term}%")
                    ->orWhere('view', 'like', "%{$term}%")
                    ->orWhere('coordinates', 'like', "%{$term}%");
            });
        }

        return $query;
    }

    protected function indexOrder($query, Request $request)
    {
        return $query->orderBy('listing_number')->orderBy('id');
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), $this->rulesStore($request), [
            'listing_number.unique' => 'El campo No. ya está registrado en el inventario. Usa uno distinto.',
        ]);
        if ($validator->fails()) return response()->json(['message' => 'Validation error', 'errors' => $validator->errors()], 422);
        $data = $validator->validated(); unset($data['image']);
        $row = DB::transaction(function () use ($data, $request) {
            $row = LocalPriceListing::create($data);
            $this->saveImage($row, $request);
            return $row;
        });
        return response()->json(['message' => 'Creado correctamente', 'data' => $row->fresh()], 201);
    }

    public function update(Request $request, $id)
    {
        $row = LocalPriceListing::findOrFail($id); $validator = Validator::make($request->all(), $this->rulesUpdate($request), [
            'listing_number.unique' => 'El campo No. ya está registrado en el inventario. Usa uno distinto.',
        ]);
        if ($validator->fails()) return response()->json(['message' => 'Validation error', 'errors' => $validator->errors()], 422);
        $data = $validator->validated(); unset($data['image']);
        DB::transaction(function () use ($row, $data, $request) {
            $row->update($data);
            $this->saveImage($row, $request);
        });
        return response()->json(['message' => 'Actualizado correctamente', 'data' => $row->fresh()]);
    }

    public function delete($id)
    {
        $row = LocalPriceListing::findOrFail($id); if ($row->image_path) Storage::disk('public')->delete($row->image_path); $row->delete();
        return response()->json(['message' => 'Eliminado correctamente']);
    }

    private function saveImage(LocalPriceListing $row, Request $request): void
    {
        if (!$request->hasFile('image')) return; if ($row->image_path) Storage::disk('public')->delete($row->image_path);
        $file = $request->file('image'); $name = Carbon::now()->format('Ymd_His') . '_' . Str::random(12) . '.' . strtolower($file->getClientOriginalExtension() ?: 'jpg');
        $row->update(['image_path' => $file->storeAs("local-price-listings/{$row->id}", $name, 'public')]);
    }
}
