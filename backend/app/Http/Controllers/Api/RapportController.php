<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\TestPlagiatRapportJob;
use App\Models\Rapport;
use Illuminate\Http\Request;

class RapportController extends Controller
{
    public function index()
    {
        $user = auth('api')->user();
        $query = Rapport::with(['etudiant.user', 'theme', 'testPlagiat', 'noteFinale']);

        if ($user->role === 'etudiant') {
            $query->where('etudiant_id', $user->etudiant->id);
        }

        return response()->json($query->latest()->paginate(15));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'titre' => 'required|string|max:255',
            'fichier' => 'required|file|mimes:pdf,doc,docx,txt|max:20480',
            'theme_id' => 'nullable|exists:themes,id',
            'session_depot_id' => 'nullable|exists:sessions_depot,id',
        ]);

        $etudiant = auth('api')->user()->etudiant;
        if (!$etudiant) {
            return response()->json(['message' => 'Accès réservé aux étudiants'], 403);
        }

        $chemin = $request->file('fichier')->store('rapports');

        $rapport = Rapport::create([
            'titre' => $data['titre'],
            'fichier_rapport' => $chemin,
            'date_soumission' => now(),
            'statut' => 'en_attente',
            'etudiant_id' => $etudiant->id,
            'theme_id' => $data['theme_id'] ?? null,
            'session_depot_id' => $data['session_depot_id'] ?? null,
        ]);

        TestPlagiatRapportJob::dispatch($rapport);

        return response()->json($rapport->load('testPlagiat'), 201);
    }

    public function show(Rapport $rapport)
    {
        return response()->json($rapport->load(['etudiant.user', 'theme', 'testPlagiat', 'noteFinale.da']));
    }

    public function changerStatut(Request $request, Rapport $rapport)
    {
        $data = $request->validate(['statut' => 'required|in:valide,rejete']);

        $user = auth('api')->user();
        if (!in_array($user->role, ['da', 'coordonnateur'])) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $rapport->changerStatut($data['statut']);

        return response()->json($rapport->fresh());
    }
}
