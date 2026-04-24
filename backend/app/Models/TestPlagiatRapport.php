<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TestPlagiatRapport extends Model
{
    protected $table = 'test_plagiat_rapports';
    protected $fillable = ['rapport_id', 'score_similarite', 'sources_detectees', 'statut', 'date_test'];
    protected $casts = ['sources_detectees' => 'array', 'date_test' => 'datetime'];

    public function rapport() { return $this->belongsTo(Rapport::class); }

    public function mettreAJourStatut(string $statut, float $score = 0, array $sources = []): void
    {
        $this->update(['statut' => $statut, 'score_similarite' => $score, 'sources_detectees' => $sources]);
    }
}
