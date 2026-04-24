<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('filieres', function (Blueprint $table) {
            $table->id();
            $table->string('no_filiere')->unique();
            $table->string('nom_filiere');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('etudiants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('ine')->unique();
            $table->string('niveau');
            $table->foreignId('filiere_id')->nullable()->constrained('filieres')->nullOnDelete();
        });

        Schema::create('sessions_depot', function (Blueprint $table) {
            $table->id();
            $table->string('titre');
            $table->enum('type', ['theme', 'rapport', 'test']);
            $table->dateTime('date_ouverture');
            $table->dateTime('date_fermeture');
            $table->boolean('est_ouverte')->default(true);
            $table->foreignId('da_id')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('themes', function (Blueprint $table) {
            $table->id();
            $table->string('titre');
            $table->text('description');
            $table->date('date_proposition');
            $table->date('date_validation')->nullable();
            $table->enum('statut', ['en_attente', 'valide', 'rejete'])->default('en_attente');
            $table->foreignId('etudiant_id')->constrained('etudiants')->cascadeOnDelete();
            $table->foreignId('session_depot_id')->nullable()->constrained('sessions_depot')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('rapports', function (Blueprint $table) {
            $table->id();
            $table->string('titre');
            $table->string('fichier_rapport');
            $table->dateTime('date_soumission');
            $table->enum('statut', ['en_attente', 'valide', 'rejete'])->default('en_attente');
            $table->foreignId('etudiant_id')->constrained('etudiants')->cascadeOnDelete();
            $table->foreignId('theme_id')->nullable()->constrained('themes')->nullOnDelete();
            $table->foreignId('session_depot_id')->nullable()->constrained('sessions_depot')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('test_plagiat_themes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('theme_id')->constrained('themes')->cascadeOnDelete();
            $table->float('score_similarite')->default(0);
            $table->json('sources_detectees')->nullable();
            $table->enum('statut', ['en_cours', 'termine', 'erreur'])->default('en_cours');
            $table->dateTime('date_test');
            $table->timestamps();
        });

        Schema::create('test_plagiat_rapports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rapport_id')->constrained('rapports')->cascadeOnDelete();
            $table->float('score_similarite')->default(0);
            $table->json('sources_detectees')->nullable();
            $table->enum('statut', ['en_cours', 'termine', 'erreur'])->default('en_cours');
            $table->dateTime('date_test');
            $table->timestamps();
        });

        Schema::create('notes_finales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rapport_id')->constrained('rapports')->cascadeOnDelete();
            $table->foreignId('da_id')->constrained('users')->cascadeOnDelete();
            $table->float('note');
            $table->enum('decision', ['admis', 'ajourné', 'en_deliberation']);
            $table->date('date_note');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notes_finales');
        Schema::dropIfExists('test_plagiat_rapports');
        Schema::dropIfExists('test_plagiat_themes');
        Schema::dropIfExists('rapports');
        Schema::dropIfExists('themes');
        Schema::dropIfExists('sessions_depot');
        Schema::dropIfExists('etudiants');
        Schema::dropIfExists('filieres');
    }
};
