<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SessionDepot;
use Illuminate\Http\Request;

class SessionDepotController extends Controller
{
    public function index()
    {
        return response()->json(SessionDepot::with('da')->latest()->get());
    }

    public function store(Request $request)
    {
        if (auth('api')->user()->role !== 'da') {
            return response()->json(['message' => 'Réservé au DA'], 403);
        }

        $data = $request->validate([
            'titre' => 'required|string|max:255',
            'type' => 'required|in:theme,rapport,test',
            'date_ouverture' => 'required|date',
            'date_fermeture' => 'required|date|after:date_ouverture',
        ]);

        $session = SessionDepot::create([...$data, 'da_id' => auth('api')->id()]);

        return response()->json($session, 201);
    }

    public function toggleOuverture(SessionDepot $session)
    {
        if (auth('api')->user()->role !== 'da') {
            return response()->json(['message' => 'Réservé au DA'], 403);
        }

        $session->update(['est_ouverte' => !$session->est_ouverte]);

        return response()->json($session->fresh());
    }
}
