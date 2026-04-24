<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\TestPlagiatThemeJob;
use App\Models\Theme;
use Illuminate\Http\Request;

class ThemeController extends Controller
{
    public function index(Request $request)
    {
        $user = auth('api')->user();
        $query = Theme::with(['etudiant.user', 'testPlagiat']);

        if ($user->role === 'etudiant') {
            $query->where('etudiant_id', $user->etudiant->id);
        }

        return response()->json($query->latest()->paginate(15));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'session_depot_id' => 'nullable|exists:sessions_depot,id',
        ]);

        $etudiant = auth('api')->user()->etudiant;

        if (!$etudiant) {
            return response()->json(['message' => 'Accès réservé aux étudiants'], 403);
        }

        $theme = Theme::create([
            ...$data,
            'date_proposition' => now()->toDateString(),
            'statut' => 'en_attente',
            'etudiant_id' => $etudiant->id,
        ]);

        TestPlagiatThemeJob::dispatch($theme);

        return response()->json($theme->load('testPlagiat'), 201);
    }

    public function show(Theme $theme)
    {
        return response()->json($theme->load(['etudiant.user', 'testPlagiat']));
    }

    public function changerStatut(Request $request, Theme $theme)
    {
        $data = $request->validate(['statut' => 'required|in:valide,rejete']);

        $user = auth('api')->user();
        if (!in_array($user->role, ['da', 'coordonnateur'])) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $theme->changerStatut($data['statut']);

        return response()->json($theme->fresh());
    }
}
