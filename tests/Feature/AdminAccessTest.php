<?php

namespace Tests\Feature;

use App\Models\Profile;
use App\Models\TestResponse;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_read_admin_profiles(): void
    {
        $this->getJson('/api/admin/profiles')->assertUnauthorized();
        $this->getJson('/api/admin/summary')->assertUnauthorized();
        $this->getJson('/api/admin/session')->assertOk()->assertJson(['authenticated' => false]);
    }

    public function test_admin_summary_includes_today_page_views_and_defaults_to_zero(): void
    {
        $this->travelTo(now()->setDate(2025, 6, 15)->setTime(12, 0));

        $admin = User::factory()->create();
        $admin->forceFill(['is_admin' => true])->save();
        $this->actingAs($admin);

        $this->getJson('/api/admin/summary')
            ->assertOk()
            ->assertJsonPath('page_views_today', 0);

        $this->get('/')->assertOk();
        $this->get('/')->assertOk();

        $this->getJson('/api/admin/summary')
            ->assertOk()
            ->assertJsonPath('page_views_today', 2);
    }

    public function test_only_an_admin_can_start_an_admin_session(): void
    {
        $user = User::factory()->create([
            'email' => 'member@example.test',
            'password' => 'member-password',
        ]);

        $this->postJson('/api/admin/login', [
            'email' => $user->email,
            'password' => 'member-password',
        ])->assertUnauthorized();

        $admin = User::factory()->create([
            'email' => 'admin@example.test',
            'password' => 'admin-password',
        ]);
        $admin->forceFill(['is_admin' => true])->save();

        $this->postJson('/api/admin/login', [
            'email' => $admin->email,
            'password' => 'admin-password',
        ])->assertOk()->assertJson(['ok' => true]);

        $this->getJson('/api/admin/me')->assertOk()->assertJsonPath('email', $admin->email);
        $this->getJson('/api/admin/session')->assertOk()->assertJson(['authenticated' => true]);
    }

    public function test_admin_profile_list_contains_only_operational_fields(): void
    {
        $admin = User::factory()->create();
        $admin->forceFill(['is_admin' => true])->save();
        $profile = Profile::create([
            'user_id' => $admin->id,
            'email' => $admin->email,
            'prenom' => 'Awa',
            'initiale' => 'D',
            'filiere' => 'L2 Droit',
            'contacts' => ['whatsapp' => '+22900000000'],
        ]);
        TestResponse::create([
            'profile_id' => $profile->id,
            'answers' => ['q1' => ['choice' => 'jamais']],
            'completed' => true,
        ]);

        $this->actingAs($admin)
            ->getJson('/api/admin/profiles')
            ->assertOk()
            ->assertJsonPath('data.0.id', $profile->id)
            ->assertJsonPath('data.0.test_completed', true)
            ->assertJsonMissingPath('data.0.email')
            ->assertJsonMissingPath('data.0.contacts');

        $this->actingAs($admin)->getJson('/api/admin/profiles?q=&status=all')->assertOk();
    }

    public function test_public_registration_cannot_replace_an_admin_account(): void
    {
        $admin = User::factory()->create([
            'email' => 'protected-admin@example.test',
            'password' => 'original-admin-password',
        ]);
        $admin->forceFill(['is_admin' => true])->save();

        $this->postJson('/api/register', [
            'prenom' => 'Intruder',
            'initiale' => 'X',
            'email' => $admin->email,
            'password' => 'new-attacker-password',
        ])->assertUnprocessable();

        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'is_admin' => true,
        ]);
        $this->assertTrue(Hash::check('original-admin-password', $admin->fresh()->password));
    }
}
