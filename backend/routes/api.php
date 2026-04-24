<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\NoteFinaleController;
use App\Http\Controllers\Api\RapportController;
use App\Http\Controllers\Api\SessionDepotController;
use App\Http\Controllers\Api\ThemeController;
use Illuminate\Support\Facades\Route;

// Auth
Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);
    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

// Routes protégées
Route::middleware('auth:api')->group(function () {
    // Thèmes
    Route::get('themes', [ThemeController::class, 'index']);
    Route::post('themes', [ThemeController::class, 'store']);
    Route::get('themes/{theme}', [ThemeController::class, 'show']);
    Route::put('themes/{theme}/statut', [ThemeController::class, 'changerStatut']);

    // Rapports
    Route::get('rapports', [RapportController::class, 'index']);
    Route::post('rapports', [RapportController::class, 'store']);
    Route::get('rapports/{rapport}', [RapportController::class, 'show']);
    Route::put('rapports/{rapport}/statut', [RapportController::class, 'changerStatut']);

    // Notes finales
    Route::post('rapports/{rapport}/note', [NoteFinaleController::class, 'store']);

    // Sessions de dépôt
    Route::get('sessions-depot', [SessionDepotController::class, 'index']);
    Route::post('sessions-depot', [SessionDepotController::class, 'store']);
    Route::patch('sessions-depot/{session}/toggle', [SessionDepotController::class, 'toggleOuverture']);
});
