<?php

namespace App\Jobs;

use App\Models\Theme;
use App\Models\TestPlagiatTheme;
use App\Services\PlagiatService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;

class TestPlagiatThemeJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public function __construct(private Theme $theme) {}

    public function handle(PlagiatService $service): void
    {
        $test = TestPlagiatTheme::create([
            'theme_id' => $this->theme->id,
            'statut' => 'en_cours',
            'date_test' => now(),
        ]);

        try {
            $texteSource = $this->theme->titre . ' ' . $this->theme->description;

            $autresThemes = Theme::where('id', '!=', $this->theme->id)
                ->whereIn('statut', ['valide', 'en_attente'])
                ->get()
                ->mapWithKeys(fn($t) => [$t->id => $t->titre . ' ' . $t->description])
                ->toArray();

            $resultat = $service->analyser($texteSource, $autresThemes);

            $test->mettreAJourStatut('termine', $resultat['score_max'], $resultat['sources']);
        } catch (\Exception $e) {
            $test->mettreAJourStatut('erreur');
        }
    }
}
