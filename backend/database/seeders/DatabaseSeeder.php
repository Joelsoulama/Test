<?php

namespace Database\Seeders;

use App\Models\Filiere;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $filiere = Filiere::create([
            'no_filiere' => 'INFO-L3',
            'nom_filiere' => 'Informatique Licence 3',
            'description' => 'Filière informatique niveau licence 3',
        ]);

        $da = User::create([
            'nom' => 'Dupont',
            'prenom' => 'Jean',
            'email' => 'da@test.com',
            'password' => Hash::make('password'),
            'role' => 'da',
        ]);

        $coord = User::create([
            'nom' => 'Martin',
            'prenom' => 'Sophie',
            'email' => 'coord@test.com',
            'password' => Hash::make('password'),
            'role' => 'coordonnateur',
        ]);
        $coord->coordonnateur()->create(['no_coordonnateur' => 'COORD-001', 'grade' => 'Maître de conférences']);

        $etudiant = User::create([
            'nom' => 'Diallo',
            'prenom' => 'Amadou',
            'email' => 'etudiant@test.com',
            'password' => Hash::make('password'),
            'role' => 'etudiant',
        ]);
        $etudiant->etudiant()->create(['ine' => 'INE123456', 'niveau' => 'L3', 'filiere_id' => $filiere->id]);
    }
}
