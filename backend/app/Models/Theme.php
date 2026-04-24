<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Theme extends Model
{
    protected $fillable = ['titre', 'description', 'date_proposition', 'date_validation', 'statut', 'etudiant_id', 'session_depot_id'];

    public function etudiant() { return $this->belongsTo(Etudiant::class); }
    public function sessionDepot() { return $this->belongsTo(SessionDepot::class); }
    public function testPlagiat() { return $this->hasOne(TestPlagiatTheme::class); }

    public function changerStatut(string $statut): void
    {
        $this->update(['statut' => $statut, 'date_validation' => in_array($statut, ['valide', 'rejete']) ? now() : null]);
    }
}
