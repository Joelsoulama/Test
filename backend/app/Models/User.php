<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    protected $fillable = ['nom', 'prenom', 'email', 'password', 'role', 'statut'];
    protected $hidden = ['password'];

    public function getJWTIdentifier() { return $this->getKey(); }
    public function getJWTCustomClaims() { return ['role' => $this->role]; }

    public function etudiant() { return $this->hasOne(Etudiant::class); }
    public function coordonnateur() { return $this->hasOne(Coordonnateur::class); }
    public function sessionsDepot() { return $this->hasMany(SessionDepot::class, 'da_id'); }
    public function notesFinales() { return $this->hasMany(NoteFinale::class, 'da_id'); }
}
