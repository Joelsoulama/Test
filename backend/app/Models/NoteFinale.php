<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NoteFinale extends Model
{
    protected $fillable = ['rapport_id', 'da_id', 'note', 'decision', 'date_note'];

    public function rapport() { return $this->belongsTo(Rapport::class); }
    public function da() { return $this->belongsTo(User::class, 'da_id'); }
}
