<?php

namespace App\Http\Controllers;

use App\Models\PreRegistration;
use App\Models\Profile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function csrfToken(Request $request)
    {
        return response()->json(['token' => $request->session()->token()]);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt([
            'email' => strtolower($validated['email']),
            'password' => $validated['password'],
            'is_admin' => true,
        ])) {
            return response()->json(['message' => 'Identifiant ou mot de passe incorrect.'], 401);
        }

        $request->session()->regenerate();

        return response()->json(['ok' => true]);
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['ok' => true]);
    }

    public function current(Request $request)
    {
        return response()->json([
            'email' => $request->user()->email,
            'name' => $request->user()->name,
        ]);
    }

    public function session(Request $request)
    {
        $admin = $request->user();
        if (! $admin || ! $admin->is_admin) {
            return response()->json(['authenticated' => false]);
        }

        return response()->json([
            'authenticated' => true,
            'email' => $admin->email,
        ]);
    }

    public function summary()
    {
        $profiles = Profile::query();
        $pageViewsToday = (int) (DB::table('daily_page_views')
            ->where('view_date', now('Europe/Paris')->toDateString())
            ->value('views') ?? 0);

        return response()->json([
            'profiles' => (clone $profiles)->count(),
            'completed_tests' => (clone $profiles)->whereHas('testResponse', function ($query) {
                $query->where('completed', true);
            })->count(),
            'pending_tests' => (clone $profiles)->whereDoesntHave('testResponse', function ($query) {
                $query->where('completed', true);
            })->count(),
            'preregistrations' => PreRegistration::count(),
            'page_views_today' => $pageViewsToday,
        ])->header('Cache-Control', 'no-store');
    }

    public function profiles(Request $request)
    {
        $validated = $request->validate([
            'q' => ['sometimes', 'nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'in:all,completed,pending'],
        ]);

        $query = Profile::query()
            ->with('testResponse:id,profile_id,completed')
            ->select(['id', 'prenom', 'initiale', 'filiere', 'created_at'])
            ->orderByDesc('id');

        if (! empty($validated['q'])) {
            $term = trim($validated['q']);
            $query->where(function ($query) use ($term) {
                $query->where('prenom', 'like', '%'.$term.'%')
                    ->orWhere('filiere', 'like', '%'.$term.'%');

                if (ctype_digit($term)) {
                    $query->orWhere('id', (int) $term);
                }
            });
        }

        if (($validated['status'] ?? 'all') === 'completed') {
            $query->whereHas('testResponse', fn ($query) => $query->where('completed', true));
        } elseif (($validated['status'] ?? 'all') === 'pending') {
            $query->whereDoesntHave('testResponse', fn ($query) => $query->where('completed', true));
        }

        $page = $query->paginate(20);
        $page->getCollection()->transform(function (Profile $profile) {
            return [
                'id' => $profile->id,
                'prenom' => $profile->prenom,
                'initiale' => $profile->initiale,
                'filiere' => $profile->filiere,
                'test_completed' => (bool) ($profile->testResponse && $profile->testResponse->completed),
                'created_at' => $profile->created_at->toIso8601String(),
            ];
        });

        return response()->json($page)->header('Cache-Control', 'no-store');
    }
}
