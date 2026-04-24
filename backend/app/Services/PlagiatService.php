<?php

namespace App\Services;

class PlagiatService
{
    private int $shingleSize;

    public function __construct(int $shingleSize = 3)
    {
        $this->shingleSize = $shingleSize;
    }

    public function analyser(string $texteSource, array $textesReference): array
    {
        $shinglesSource = $this->genererShingles($texteSource);
        $resultats = [];

        foreach ($textesReference as $id => $texte) {
            $shinglesRef = $this->genererShingles($texte);
            $score = $this->similariteCosinus($shinglesSource, $shinglesRef);
            if ($score > 0.1) {
                $resultats[] = ['id' => $id, 'score' => round($score * 100, 2)];
            }
        }

        usort($resultats, fn($a, $b) => $b['score'] <=> $a['score']);

        return [
            'score_max' => !empty($resultats) ? $resultats[0]['score'] : 0,
            'sources' => array_slice($resultats, 0, 5),
        ];
    }

    private function genererShingles(string $texte): array
    {
        $mots = preg_split('/\s+/', strtolower(strip_tags($texte)), -1, PREG_SPLIT_NO_EMPTY);
        $shingles = [];

        for ($i = 0; $i <= count($mots) - $this->shingleSize; $i++) {
            $shingles[implode(' ', array_slice($mots, $i, $this->shingleSize))] = 1;
        }

        return $shingles;
    }

    private function similariteCosinus(array $a, array $b): float
    {
        if (empty($a) || empty($b)) return 0.0;

        $intersection = count(array_intersect_key($a, $b));
        $denominateur = sqrt(count($a)) * sqrt(count($b));

        return $denominateur > 0 ? $intersection / $denominateur : 0.0;
    }
}
