<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SessionDepot extends Model
{
    protected $fillable = ['titre', 'type', 'date_ouverture', 'date_fermeture', 'est_ouverte', 'da_id'];
    protected $casts = ['date_ouverture' => 'datetime', 'date_fermeture' => 'datetime', 'est_ouverte' => 'boolean'];

    public function da() { return $this->belongsTo(User::class, 'da_id'); }
    public function themes() { return $this->hasMany(Theme::class); }
    public function rapports() { return $this->hasMany(Rapport::class); }

    public function estActive(): bool
    {
        return $this->est_ouverte && now()->between($this->date_ouverture, $this->date_fermeture);
    }
}
