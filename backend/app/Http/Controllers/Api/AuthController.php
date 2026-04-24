<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if (!$token = auth('api')->attempt($credentials)) {
            return response()->json(['message' => 'Identifiants invalides'], 401);
        }

        return $this->respondWithToken($token);
    }

    public function register(Request $request)
    {
        $data = $request->validate([
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'email' => 'required|email|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|in:etudiant,da,coordonnateur',
            'ine' => 'required_if:role,etudiant|string',
            'niveau' => 'required_if:role,etudiant|string',
            'filiere_id' => 'nullable|exists:filieres,id',
            'no_coordonnateur' => 'required_if:role,coordonnateur|string',
            'grade' => 'required_if:role,coordonnateur|string',
        ]);

        $user = User::create([
            'nom' => $data['nom'],
            'prenom' => $data['prenom'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
        ]);

        if ($data['role'] === 'etudiant') {
            $user->etudiant()->create([
                'ine' => $data['ine'],
                'niveau' => $data['niveau'],
                'filiere_id' => $data['filiere_id'] ?? null,
            ]);
        } elseif ($data['role'] === 'coordonnateur') {
            $user->coordonnateur()->create([
                'no_coordonnateur' => $data['no_coordonnateur'],
                'grade' => $data['grade'],
            ]);
        }

        $token = auth('api')->login($user);
        return $this->respondWithToken($token, 201);
    }

    public function me()
    {
        $user = auth('api')->user()->load(['etudiant.filiere', 'coordonnateur']);
        return response()->json($user);
    }

    public function logout()
    {
        auth('api')->logout();
        return response()->json(['message' => 'Déconnexion réussie']);
    }

    private function respondWithToken(string $token, int $status = 200)
    {
        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
            'user' => auth('api')->user()->load(['etudiant.filiere', 'coordonnateur']),
        ], $status);
    }
}
