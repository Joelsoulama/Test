<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Etudiant extends Model
{
    public $timestamps = false;
    protected $fillable = ['user_id', 'ine', 'niveau', 'filiere_id'];

    public function user() { return $this->belongsTo(User::class); }
    public function filiere() { return $this->belongsTo(Filiere::class); }
    public function themes() { return $this->hasMany(Theme::class); }
    public function rapports() { return $this->hasMany(Rapport::class); }
}
