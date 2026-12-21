<?php

namespace App\Http\Controllers;

use App\Models\Entities\Zone;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ZoneController extends BaseCrudController
{
    protected function model(): string
    {
        return Zone::class;
    }

    protected function rulesStore(Request $request): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    protected function rulesUpdate(Request $request): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    protected function applyIndexQuery($query, Request $request)
    {
        if ($request->filled('is_active')) {
            $query->where('is_active', filter_var($request->get('is_active'), FILTER_VALIDATE_BOOLEAN));
        }

        if ($request->filled('q')) {
            $term = trim((string) $request->get('q'));
            $query->where(function ($inner) use ($term) {
                $inner->where('name', 'like', "%{$term}%");
            });
        }

        return $query;
    }

    protected function indexOrder($query, Request $request)
    {
        return $query->orderBy('name');
    }

    protected function beforeStore(array $data, Request $request): array
    {
        return $this->normalizedData($data);
    }

    protected function beforeUpdate(array $data, Request $request, Model $model): array
    {
        if (array_key_exists('name', $data)) {
            $data['name'] = $this->cleanText($data['name']);
        }

        $name = $data['name'] ?? $model->name;
        $this->ensureUnique($name, $model->id);

        return $data;
    }

    public function delete($id)
    {
        $zone = Zone::query()->findOrFail($id);
        $inUse = DB::table('spaces')->where('zone_id', $zone->id)->exists();

        if ($inUse) {
            $zone->update(['is_active' => false]);

            return response()->json([
                'message' => 'La zona está asignada a espacios y fue desactivada para conservar su historial.',
                'data' => $zone->fresh(),
            ]);
        }

        $zone->delete();

        return response()->json(['message' => 'Zona eliminada correctamente.']);
    }

    private function normalizedData(array $data): array
    {
        $data['name'] = $this->cleanText($data['name']);
        $data['is_active'] = $data['is_active'] ?? true;
        $this->ensureUnique($data['name']);

        return $data;
    }

    private function ensureUnique(string $name, ?int $exceptId = null): void
    {
        $query = Zone::query()->whereRaw('LOWER(name) = ?', [mb_strtolower($name)]);
        if ($exceptId !== null) $query->whereKeyNot($exceptId);

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'name' => ['Ya existe una zona con ese nombre.'],
            ]);
        }
    }

    private function cleanText(string $value): string
    {
        return trim((string) preg_replace('/\s+/', ' ', $value));
    }

}
