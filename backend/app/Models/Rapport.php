<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rapport extends Model
{
    protected $fillable = ['titre', 'fichier_rapport', 'date_soumission', 'statut', 'etudiant_id', 'theme_id', 'session_depot_id'];

    public function etudiant() { return $this->belongsTo(Etudiant::class); }
    public function theme() { return $this->belongsTo(Theme::class); }
    public function sessionDepot() { return $this->belongsTo(SessionDepot::class); }
    public function testPlagiat() { return $this->hasOne(TestPlagiatRapport::class); }
    public function noteFinale() { return $this->hasOne(NoteFinale::class); }

    public function changerStatut(string $statut): void
    {
        $this->update(['statut' => $statut]);
    }
}
