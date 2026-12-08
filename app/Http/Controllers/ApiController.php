<?php

namespace App\Http\Controllers;

use App\Models\PreRegistration;
use App\Models\Profile;
use App\Models\TestResponse;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ApiController extends Controller
{
    private const QUESTION_IDS = 'q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,q11,q12,q13,q14,q15,q16,q17,q18,q19,q20,q21,q22,q23,q24,q25,q26,q27,q28,q29,q30';

    public function health(): JsonResponse
    {
        return response()->json(['status' => 'ok', 'service' => 'valenmatch']);
    }

    public function preregister(Request $request): JsonResponse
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

    public function register(Request $request): JsonResponse
    {
        $email = $request->input('email');
        if (is_string($email)) {
            $request->merge(['email' => strtolower(trim($email))]);
        }

        $validated = $request->validate([
            'prenom' => ['required', 'string', 'max:80'],
            'initiale' => ['required', 'string', 'size:1'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'max:128'],
            'website' => ['prohibited'],
        ], [
            'website.prohibited' => 'La demande ne peut pas être traitée.',
        ]);

        $email = $validated['email'];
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

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'ok' => true,
            'profile' => $profile,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'max:128'],
        ]);

        $email = strtolower($validated['email']);
        if (! Auth::attempt([
            'email' => $email,
            'password' => $validated['password'],
            'is_admin' => false,
        ])) {
            return response()->json([
                'message' => 'Email ou mot de passe incorrect.',
            ], 401);
        }

        $request->session()->regenerate();
        $profile = Profile::where('user_id', $request->user()->id)->first();
        if (! $profile) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return response()->json([
                'message' => 'Aucun profil ValenMatch n’est associé à ce compte.',
            ], 404);
        }

        return response()->json([
            'ok' => true,
            'profile' => $profile,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['ok' => true]);
    }

    public function saveProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'filiere' => ['required', 'string', 'max:255'],
            'contacts' => ['required', 'array:whatsapp,instagram,snapchat,facebook', 'min:1', 'max:4'],
            'contacts.*' => ['required', 'string', 'min:3', 'max:100', 'not_regex:/^\s*$/'],
            'canal_principal' => ['required', 'string', 'in:whatsapp,instagram,snapchat,facebook'],
            'tags' => ['sometimes', 'array', 'max:3'],
            'tags.*' => [
                'string',
                'distinct',
                Rule::in([
                    'Musique', 'Cinéma', 'Séries', 'Voyages', 'Sport', 'Lecture',
                    'Cuisine', 'Jeux vidéo', 'Nature', 'Danse', 'Photographie', 'Art',
                ]),
            ],
        ]);

        if (! array_key_exists($validated['canal_principal'], $validated['contacts'])) {
            throw ValidationException::withMessages([
                'canal_principal' => 'Le canal principal doit avoir une coordonnée renseignée.',
            ]);
        }

        $profile = Profile::where('user_id', $request->user()->id)->firstOrFail();
        $profile->fill([
            'filiere' => $validated['filiere'],
            'contacts' => $validated['contacts'],
            'canal_principal' => $validated['canal_principal'],
            'tags' => $validated['tags'] ?? [],
        ]);
        $profile->save();

        return response()->json(['ok' => true, 'profile' => $profile]);
    }

    public function saveTest(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'answers' => ['required', 'array:'.self::QUESTION_IDS],
            'answers.*' => ['required', 'array:choice,free'],
            'answers.*.choice' => ['nullable', 'string', 'max:80'],
            'answers.*.free' => ['nullable', 'string', 'max:60'],
            'intensity' => ['sometimes', 'array:'.self::QUESTION_IDS],
            'intensity.*' => ['integer', 'in:1,2,3'],
            'dealbreakers' => ['sometimes', 'array:'.self::QUESTION_IDS],
            'dealbreakers.*' => ['required', 'string', 'max:80'],
            'completed' => ['sometimes', 'boolean'],
        ]);

        $profile = Profile::where('user_id', $request->user()->id)->firstOrFail();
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
