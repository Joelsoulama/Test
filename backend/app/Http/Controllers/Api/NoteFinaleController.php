<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NoteFinale;
use App\Models\Rapport;
use Illuminate\Http\Request;

class NoteFinaleController extends Controller
{
    public function store(Request $request, Rapport $rapport)
    {
        if (auth('api')->user()->role !== 'da') {
            return response()->json(['message' => 'Réservé au DA'], 403);
        }

        $data = $request->validate([
            'note' => 'required|numeric|min:0|max:20',
            'decision' => 'required|in:admis,ajourné,en_deliberation',
        ]);

        $note = NoteFinale::updateOrCreate(
            ['rapport_id' => $rapport->id],
            [...$data, 'da_id' => auth('api')->id(), 'date_note' => now()->toDateString()]
        );

        return response()->json($note->load(['da', 'rapport']), 201);
    }
}
