<?php

namespace App\Jobs;

use App\Models\Rapport;
use App\Models\TestPlagiatRapport;
use App\Services\PlagiatService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;

class TestPlagiatRapportJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public function __construct(private Rapport $rapport) {}

    public function handle(PlagiatService $service): void
    {
        $test = TestPlagiatRapport::create([
            'rapport_id' => $this->rapport->id,
            'statut' => 'en_cours',
            'date_test' => now(),
        ]);

        try {
            $texteSource = $this->extraireTexte($this->rapport->fichier_rapport);

            $autresRapports = Rapport::where('id', '!=', $this->rapport->id)
                ->where('statut', 'valide')
                ->get()
                ->mapWithKeys(fn($r) => [$r->id => $this->extraireTexte($r->fichier_rapport)])
                ->toArray();

            $resultat = $service->analyser($texteSource, $autresRapports);

            $test->mettreAJourStatut('termine', $resultat['score_max'], $resultat['sources']);
        } catch (\Exception $e) {
            $test->mettreAJourStatut('erreur');
        }
    }

    private function extraireTexte(string $chemin): string
    {
        $cheminComplet = storage_path('app/' . $chemin);
        if (!file_exists($cheminComplet)) return '';

        $extension = pathinfo($cheminComplet, PATHINFO_EXTENSION);

        if ($extension === 'txt') {
            return file_get_contents($cheminComplet);
        }

        // Pour PDF, retourner le contenu brut (à améliorer avec smalot/pdfparser)
        return file_get_contents($cheminComplet);
    }
}
