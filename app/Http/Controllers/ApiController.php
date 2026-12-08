<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\PreRegistration;
use App\Models\Profile;
use App\Models\TestResponse;
use App\Models\User;

class ApiController extends Controller
{
    public function health()
    {
        return response()->json(['status' => 'ok', 'service' => 'valenmatch']);
    }

    public function preregister(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ]);

        $entry = PreRegistration::updateOrCreate(
            ['email' => strtolower($validated['email'])],
        );

        return response()->json([
            'ok' => true,
            'id' => $entry->id,
        ], 201);
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'prenom' => ['required', 'string', 'max:80'],
            'initiale' => ['required', 'string', 'size:1'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $email = strtolower($validated['email']);
        [$user, $profile] = DB::transaction(function () use ($validated, $email) {
            $user = User::create([
                'name' => $validated['prenom'].' '.$validated['initiale'],
                'email' => $email,
                'password' => Hash::make($validated['password']),
            ]);

            $profile = Profile::create([
                'user_id' => $user->id,
                'email' => $email,
                'prenom' => $validated['prenom'],
                'initiale' => strtoupper($validated['initiale']),
            ]);

            return [$user, $profile];
        });

        return response()->json([
            'ok' => true,
            'profile' => $profile,
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $email = strtolower($validated['email']);
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Email ou mot de passe incorrect.',
            ], 401);
        }

        $profile = Profile::where('email', $email)->first();
        if (! $profile) {
            return response()->json([
                'message' => 'Aucun profil ValenMatch n’est associé à ce compte.',
            ], 404);
        }

        return response()->json([
            'ok' => true,
            'profile' => $profile,
        ]);
    }

    public function saveProfile(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'filiere' => ['required', 'string', 'max:255'],
            'contacts' => ['required', 'array', 'min:1'],
            'canal_principal' => ['required', 'string', 'in:whatsapp,instagram,snapchat,facebook'],
            'tags' => ['sometimes', 'array', 'max:3'],
        ]);

        $profile = Profile::where('email', strtolower($validated['email']))->firstOrFail();
        $profile->fill([
            'filiere' => $validated['filiere'],
            'contacts' => $validated['contacts'],
            'canal_principal' => $validated['canal_principal'],
            'tags' => $validated['tags'] ?? [],
        ]);
        $profile->save();

        return response()->json(['ok' => true, 'profile' => $profile]);
    }

    public function saveTest(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'answers' => ['required', 'array'],
            'intensity' => ['sometimes', 'array'],
            'dealbreakers' => ['sometimes', 'array'],
            'completed' => ['sometimes', 'boolean'],
        ]);

        $profile = Profile::where('email', strtolower($validated['email']))->firstOrFail();
        $response = TestResponse::updateOrCreate(
            ['profile_id' => $profile->id],
            [
                'answers' => $validated['answers'],
                'intensity' => $validated['intensity'] ?? [],
                'dealbreakers' => $validated['dealbreakers'] ?? [],
                'completed' => (bool) ($validated['completed'] ?? false),
            ],
        );

        return response()->json(['ok' => true, 'test' => $response]);
    }
}
